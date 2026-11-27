package com.customer.relationship.and.sales.lead.management.system.demo.repository;

import com.customer.relationship.and.sales.lead.management.system.demo.model.Opportunity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {
    long countByLead_LeadId(Long leadId);
}
