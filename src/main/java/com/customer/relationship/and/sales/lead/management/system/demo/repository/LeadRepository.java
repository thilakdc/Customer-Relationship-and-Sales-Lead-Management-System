package com.customer.relationship.and.sales.lead.management.system.demo.repository;

import com.customer.relationship.and.sales.lead.management.system.demo.model.Lead;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    long countByCompany_CompanyId(Long companyId);
    long countByContact_ContactId(Long contactId);
}
