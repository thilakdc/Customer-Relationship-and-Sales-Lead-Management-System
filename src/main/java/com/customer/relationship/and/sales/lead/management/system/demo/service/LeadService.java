package com.customer.relationship.and.sales.lead.management.system.demo.service;

import com.customer.relationship.and.sales.lead.management.system.demo.dto.ApiModels.LeadData;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ConflictException;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ResourceNotFoundException;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Company;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Contact;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Lead;
import com.customer.relationship.and.sales.lead.management.system.demo.model.LeadStatus;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.ActivityRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.CompanyRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.ContactRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.LeadRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.OpportunityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class LeadService {

    private final LeadRepository leads;
    private final CompanyRepository companies;
    private final ContactRepository contacts;
    private final ActivityRepository activities;
    private final OpportunityRepository opportunities;

    public LeadService(
            LeadRepository leads,
            CompanyRepository companies,
            ContactRepository contacts,
            ActivityRepository activities,
            OpportunityRepository opportunities
    ) {
        this.leads = leads;
        this.companies = companies;
        this.contacts = contacts;
        this.activities = activities;
        this.opportunities = opportunities;
    }

    @Transactional(readOnly = true)
    public List<LeadData> findAll() {
        return leads.findAll().stream().map(LeadService::toData).toList();
    }

    @Transactional(readOnly = true)
    public LeadData findById(Long id) {
        return toData(getLead(id));
    }

    public LeadData create(LeadData data) {
        Lead lead = new Lead();
        apply(lead, data);
        return toData(leads.save(lead));
    }

    public LeadData update(Long id, LeadData data) {
        Lead lead = getLead(id);
        apply(lead, data);
        return toData(leads.save(lead));
    }

    public void delete(Long id) {
        Lead lead = getLead(id);
        long activityCount = activities.countByLead_LeadId(id);
        long opportunityCount = opportunities.countByLead_LeadId(id);
        if (activityCount > 0 || opportunityCount > 0) {
            throw new ConflictException(
                    "Lead cannot be deleted while it has " + activityCount + " activity record(s) and "
                            + opportunityCount + " opportunity record(s)."
            );
        }
        leads.delete(lead);
    }

    private Lead getLead(Long id) {
        return leads.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead " + id + " was not found."));
    }

    private void apply(Lead lead, LeadData data) {
        Company company = companies.findById(data.companyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company " + data.companyId() + " was not found."));
        if (lead.getLeadId() != null && data.status() != null && data.status() != LeadStatus.CONVERTED
                && opportunities.countByLead_LeadId(lead.getLeadId()) > 0) {
            throw new ConflictException("A lead with an opportunity must remain in CONVERTED status.");
        }

        Contact contact = null;
        if (data.contactId() != null) {
            contact = contacts.findById(data.contactId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Contact " + data.contactId() + " was not found."
                    ));
            if (!contact.getCompany().getCompanyId().equals(company.getCompanyId())) {
                throw new ConflictException("The selected contact does not belong to the selected company.");
            }
        }

        lead.setLeadSource(data.leadSource().trim());
        lead.setCompany(company);
        lead.setContact(contact);
        lead.setAssignedTo(data.assignedTo().trim());
        lead.setCreatedDate(data.createdDate() == null
                ? (lead.getCreatedDate() == null ? LocalDate.now() : lead.getCreatedDate())
                : data.createdDate());
        lead.setStatus(data.status() == null
                ? (lead.getStatus() == null ? LeadStatus.NEW : lead.getStatus())
                : data.status());
        lead.setRating(data.rating());
        lead.setNotes(data.notes());
    }

    private static LeadData toData(Lead lead) {
        return new LeadData(
                lead.getLeadId(),
                lead.getLeadSource(),
                lead.getCompany().getCompanyId(),
                lead.getContact() == null ? null : lead.getContact().getContactId(),
                lead.getAssignedTo(),
                lead.getCreatedDate(),
                lead.getStatus(),
                lead.getRating(),
                lead.getNotes()
        );
    }
}
