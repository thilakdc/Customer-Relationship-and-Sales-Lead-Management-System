package com.customer.relationship.and.sales.lead.management.system.demo.repository;

import com.customer.relationship.and.sales.lead.management.system.demo.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactRepository extends JpaRepository<Contact, Long> {
    long countByCompany_CompanyId(Long companyId);
}
