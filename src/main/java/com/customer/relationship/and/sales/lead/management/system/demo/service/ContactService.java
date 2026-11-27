package com.customer.relationship.and.sales.lead.management.system.demo.service;

import com.customer.relationship.and.sales.lead.management.system.demo.dto.ApiModels.ContactData;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ConflictException;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ResourceNotFoundException;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Company;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Contact;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.CompanyRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.ContactRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.LeadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ContactService {

    private final ContactRepository contacts;
    private final CompanyRepository companies;
    private final LeadRepository leads;

    public ContactService(ContactRepository contacts, CompanyRepository companies, LeadRepository leads) {
        this.contacts = contacts;
        this.companies = companies;
        this.leads = leads;
    }

    @Transactional(readOnly = true)
    public List<ContactData> findAll() {
        return contacts.findAll().stream().map(ContactService::toData).toList();
    }

    @Transactional(readOnly = true)
    public ContactData findById(Long id) {
        return toData(getContact(id));
    }

    public ContactData create(ContactData data) {
        Contact contact = new Contact();
        apply(contact, data);
        return toData(contacts.save(contact));
    }

    public ContactData update(Long id, ContactData data) {
        Contact contact = getContact(id);
        apply(contact, data);
        return toData(contacts.save(contact));
    }

    public void delete(Long id) {
        Contact contact = getContact(id);
        long leadCount = leads.countByContact_ContactId(id);
        if (leadCount > 0) {
            throw new ConflictException(
                    "Contact cannot be deleted while it is referenced by " + leadCount + " lead(s)."
            );
        }
        contacts.delete(contact);
    }

    private Contact getContact(Long id) {
        return contacts.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact " + id + " was not found."));
    }

    private void apply(Contact contact, ContactData data) {
        Company company = companies.findById(data.companyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company " + data.companyId() + " was not found."));
        if (contact.getContactId() != null
                && !contact.getCompany().getCompanyId().equals(company.getCompanyId())) {
            long leadCount = leads.countByContact_ContactId(contact.getContactId());
            if (leadCount > 0) {
                throw new ConflictException(
                        "Contact company cannot be changed while it is referenced by " + leadCount + " lead(s)."
                );
            }
        }
        contact.setCompany(company);
        contact.setFirstName(data.firstName().trim());
        contact.setLastName(data.lastName().trim());
        contact.setDesignation(data.designation());
        contact.setEmail(data.email().trim());
        contact.setPhone(data.phone().trim());
    }

    private static ContactData toData(Contact contact) {
        return new ContactData(
                contact.getContactId(),
                contact.getCompany().getCompanyId(),
                contact.getFirstName(),
                contact.getLastName(),
                contact.getDesignation(),
                contact.getEmail(),
                contact.getPhone()
        );
    }
}
