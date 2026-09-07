import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import org.sqlite.SQLiteConfig;

public class SqliteInspectorCli {
    public static void main(String[] args) throws Exception {
        if (args.length < 3) {
            throw new IllegalArgumentException("expected db path, mode, and command");
        }

        String dbPath = args[0];
        boolean readonly = "readonly".equals(args[1]);
        String command = args[2];
        String url = "jdbc:sqlite:file:" + Path.of(dbPath).toAbsolutePath().normalize();
        SQLiteConfig config = new SQLiteConfig();
        config.setReadOnly(readonly);

        try (Connection connection = DriverManager.getConnection(url, config.toProperties())) {
            switch (command) {
                case "init" -> init(connection, tail(args, 3));
                case "listTables" -> listTables(connection);
                case "describeTable" -> describeTable(connection, args[3]);
                case "query" -> query(connection, Integer.parseInt(args[3]), args[4], tail(args, 5));
                default -> throw new IllegalArgumentException("unknown command");
            }
        }
    }

    private static void init(Connection connection, String[] scriptPaths) throws SQLException, IOException {
        for (String scriptPath : scriptPaths) {
            executeStatements(connection, Files.readString(Path.of(scriptPath)));
        }
        System.out.println("{\"ok\":true}");
    }

    private static void executeStatements(Connection connection, String sqlScript) throws SQLException {
        try (Statement statement = connection.createStatement()) {
            for (String sql : sqlScript.split(";")) {
                String trimmed = sql.trim();
                if (!trimmed.isEmpty()) {
                    statement.execute(trimmed);
                }
            }
        }
    }

    private static void listTables(Connection connection) throws SQLException {
        String sql = "select name from sqlite_schema where type = 'table' and name not like 'sqlite_%' order by name";
        try (PreparedStatement statement = connection.prepareStatement(sql);
             ResultSet resultSet = statement.executeQuery()) {
            List<String> tables = new ArrayList<>();
            while (resultSet.next()) {
                tables.add(resultSet.getString("name"));
            }
            System.out.println("{\"tables\":" + stringArray(tables) + "}");
        }
    }

    private static void describeTable(Connection connection, String table) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement("select name from sqlite_schema where type = 'table' and name = ?")) {
            statement.setString(1, table);
            try (ResultSet exists = statement.executeQuery()) {
                if (!exists.next()) {
                    throw new SQLException("unknown table");
                }
            }
        }

        try (PreparedStatement statement = connection.prepareStatement("pragma table_info(\"" + table + "\")");
             ResultSet resultSet = statement.executeQuery()) {
            StringBuilder json = new StringBuilder();
            json.append("{\"table\":").append(quote(table)).append(",\"columns\":[");
            boolean first = true;
            while (resultSet.next()) {
                if (!first) {
                    json.append(',');
                }
                first = false;
                json.append("{\"name\":").append(quote(resultSet.getString("name")))
                    .append(",\"type\":").append(quote(resultSet.getString("type")))
                    .append(",\"notNull\":").append(resultSet.getInt("notnull") == 1)
                    .append(",\"primaryKey\":").append(resultSet.getInt("pk") > 0)
                    .append('}');
            }
            json.append("]}");
            System.out.println(json);
        }
    }

    private static void query(Connection connection, int maxRows, String sql, String[] parameters) throws SQLException {
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setQueryTimeout(2);
            statement.setMaxRows(maxRows);
            for (int index = 0; index < parameters.length; index++) {
                statement.setString(index + 1, parameters[index]);
            }
            try (ResultSet resultSet = statement.executeQuery()) {
                ResultSetMetaData metaData = resultSet.getMetaData();
                int columnCount = metaData.getColumnCount();
                StringBuilder json = new StringBuilder();
                json.append("{\"columns\":[");
                for (int index = 1; index <= columnCount; index++) {
                    if (index > 1) {
                        json.append(',');
                    }
                    json.append(quote(metaData.getColumnLabel(index)));
                }
                json.append("],\"rows\":[");
                int rowCount = 0;
                while (resultSet.next() && rowCount < maxRows) {
                    if (rowCount > 0) {
                        json.append(',');
                    }
                    json.append('[');
                    for (int index = 1; index <= columnCount; index++) {
                        if (index > 1) {
                            json.append(',');
                        }
                        Object value = resultSet.getObject(index);
                        json.append(value == null ? "null" : quote(String.valueOf(value)));
                    }
                    json.append(']');
                    rowCount++;
                }
                json.append("],\"rowCount\":").append(rowCount).append('}');
                System.out.println(json);
            }
        }
    }

    private static String[] tail(String[] args, int start) {
        String[] tail = new String[Math.max(0, args.length - start)];
        System.arraycopy(args, start, tail, 0, tail.length);
        return tail;
    }

    private static String stringArray(List<String> values) {
        StringBuilder json = new StringBuilder("[");
        for (int index = 0; index < values.size(); index++) {
            if (index > 0) {
                json.append(',');
            }
            json.append(quote(values.get(index)));
        }
        return json.append(']').toString();
    }

    private static String quote(String value) {
        StringBuilder escaped = new StringBuilder("\"");
        for (int index = 0; index < value.length(); index++) {
            char character = value.charAt(index);
            switch (character) {
                case '"' -> escaped.append("\\\"");
                case '\\' -> escaped.append("\\\\");
                case '\n' -> escaped.append("\\n");
                case '\r' -> escaped.append("\\r");
                case '\t' -> escaped.append("\\t");
                default -> escaped.append(character);
            }
        }
        return escaped.append('"').toString();
    }
}
