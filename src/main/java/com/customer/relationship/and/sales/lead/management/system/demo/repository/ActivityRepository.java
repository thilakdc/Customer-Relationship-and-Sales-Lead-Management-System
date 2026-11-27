package com.customer.relationship.and.sales.lead.management.system.demo.repository;

import com.customer.relationship.and.sales.lead.management.system.demo.model.Activity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    long countByLead_LeadId(Long leadId);
}
