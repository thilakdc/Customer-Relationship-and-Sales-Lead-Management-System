package com.customer.relationship.and.sales.lead.management.system.demo.service;

import com.customer.relationship.and.sales.lead.management.system.demo.dto.ApiModels.CompanyData;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ConflictException;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ResourceNotFoundException;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Company;
import com.customer.relationship.and.sales.lead.management.system.demo.model.CompanyStatus;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.CompanyRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.ContactRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.LeadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CompanyService {

    private final CompanyRepository companies;
    private final ContactRepository contacts;
    private final LeadRepository leads;

    public CompanyService(
            CompanyRepository companies,
            ContactRepository contacts,
            LeadRepository leads
    ) {
        this.companies = companies;
        this.contacts = contacts;
        this.leads = leads;
    }

    @Transactional(readOnly = true)
    public List<CompanyData> findAll() {
        return companies.findAll().stream().map(CompanyService::toData).toList();
    }

    @Transactional(readOnly = true)
    public CompanyData findById(Long id) {
        return toData(getCompany(id));
    }

    public CompanyData create(CompanyData data) {
        Company company = new Company();
        apply(company, data, true);
        return toData(companies.save(company));
    }

    public CompanyData update(Long id, CompanyData data) {
        Company company = getCompany(id);
        apply(company, data, false);
        return toData(companies.save(company));
    }

    public void delete(Long id) {
        Company company = getCompany(id);
        long contactCount = contacts.countByCompany_CompanyId(id);
        long leadCount = leads.countByCompany_CompanyId(id);
        if (contactCount > 0 || leadCount > 0) {
            throw new ConflictException(
                    "Company cannot be deleted while it has " + contactCount + " contact(s) and "
                            + leadCount + " lead(s)."
            );
        }
        companies.delete(company);
    }

    private Company getCompany(Long id) {
        return companies.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company " + id + " was not found."));
    }

    private void apply(Company company, CompanyData data, boolean creating) {
        company.setCompanyName(data.companyName().trim());
        company.setIndustry(data.industry().trim());
        company.setWebsite(data.website());
        company.setCity(data.city().trim());
        company.setPhone(data.phone());
        if (data.status() != null) {
            company.setStatus(data.status());
        } else if (creating) {
            company.setStatus(CompanyStatus.ACTIVE);
        }
    }

    private static CompanyData toData(Company company) {
        return new CompanyData(
                company.getCompanyId(),
                company.getCompanyName(),
                company.getIndustry(),
                company.getWebsite(),
                company.getCity(),
                company.getPhone(),
                company.getStatus()
        );
    }
}
