package com.customer.relationship.and.sales.lead.management.system.demo.service;

import com.customer.relationship.and.sales.lead.management.system.demo.dto.ApiModels.OpportunityData;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.BadRequestException;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ResourceNotFoundException;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Lead;
import com.customer.relationship.and.sales.lead.management.system.demo.model.LeadStatus;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Opportunity;
import com.customer.relationship.and.sales.lead.management.system.demo.model.OpportunityStage;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.LeadRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.OpportunityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class OpportunityService {

    private final OpportunityRepository opportunities;
    private final LeadRepository leads;

    public OpportunityService(OpportunityRepository opportunities, LeadRepository leads) {
        this.opportunities = opportunities;
        this.leads = leads;
    }

    @Transactional(readOnly = true)
    public List<OpportunityData> findAll() {
        return opportunities.findAll().stream().map(OpportunityService::toData).toList();
    }

    @Transactional(readOnly = true)
    public OpportunityData findById(Long id) {
        return toData(getOpportunity(id));
    }

    public OpportunityData create(OpportunityData data) {
        Lead lead = getLead(data.leadId());
        requireQualifiedLead(lead);

        Opportunity opportunity = new Opportunity();
        apply(opportunity, lead, data);
        lead.setStatus(LeadStatus.CONVERTED);
        leads.save(lead);
        return toData(opportunities.save(opportunity));
    }

    public OpportunityData update(Long id, OpportunityData data) {
        Opportunity opportunity = getOpportunity(id);
        Lead lead = getLead(data.leadId());
        requireQualifiedLead(lead);
        apply(opportunity, lead, data);
        return toData(opportunities.save(opportunity));
    }

    public void delete(Long id) {
        opportunities.delete(getOpportunity(id));
    }

    private Opportunity getOpportunity(Long id) {
        return opportunities.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opportunity " + id + " was not found."));
    }

    private Lead getLead(Long id) {
        return leads.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead " + id + " was not found."));
    }

    private void requireQualifiedLead(Lead lead) {
        if (lead.getStatus() != LeadStatus.QUALIFIED && lead.getStatus() != LeadStatus.CONVERTED) {
            throw new BadRequestException("An opportunity can only be created for a QUALIFIED or CONVERTED lead.");
        }
    }

    private void apply(Opportunity opportunity, Lead lead, OpportunityData data) {
        opportunity.setLead(lead);
        opportunity.setOpportunityName(data.opportunityName().trim());
        opportunity.setEstimatedValue(data.estimatedValue());
        opportunity.setExpectedCloseDate(data.expectedCloseDate());
        opportunity.setStage(data.stage() == null
                ? (opportunity.getStage() == null ? OpportunityStage.PROSPECTING : opportunity.getStage())
                : data.stage());
        opportunity.setProbability(data.probability());
    }

    private static OpportunityData toData(Opportunity opportunity) {
        return new OpportunityData(
                opportunity.getOpportunityId(),
                opportunity.getLead().getLeadId(),
                opportunity.getOpportunityName(),
                opportunity.getEstimatedValue(),
                opportunity.getExpectedCloseDate(),
                opportunity.getStage(),
                opportunity.getProbability()
        );
    }
}
