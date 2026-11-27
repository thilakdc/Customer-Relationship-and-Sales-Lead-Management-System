package com.customer.relationship.and.sales.lead.management.system.demo.repository;

import com.customer.relationship.and.sales.lead.management.system.demo.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
}
