package com.codexenterprise.workshop.reference;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReferenceDataService {

    private final ReferenceDataRepository referenceDataRepository;

    public ReferenceDataService(ReferenceDataRepository referenceDataRepository) {
        this.referenceDataRepository = referenceDataRepository;
    }

    public List<Country> listCountries() {
        return referenceDataRepository.findActiveCountries();
    }

    public List<ShippingMethod> listShippingMethods() {
        return referenceDataRepository.findActiveShippingMethods();
    }
}
