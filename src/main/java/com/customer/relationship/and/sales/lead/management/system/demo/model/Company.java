package com.customer.relationship.and.sales.lead.management.system.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.validator.constraints.URL;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "companies", uniqueConstraints = {
        @UniqueConstraint(name = "uk_companies_company_name", columnNames = "company_name")
})
@Getter
@Setter
@NoArgsConstructor
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "company_id")
    private Long companyId;

    @NotBlank
    @Column(name = "company_name", nullable = false, unique = true)
    private String companyName;

    @NotBlank
    @Column(nullable = false)
    private String industry;

    @URL
    @Size(max = 2048)
    @Column(length = 2048)
    private String website;

    @NotBlank
    @Column(nullable = false)
    private String city;

    @NotBlank
    @Pattern(regexp = "\\d{10,15}")
    @Column(nullable = false, length = 15)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private CompanyStatus status = CompanyStatus.ACTIVE;

    @JsonIgnore
    @OneToMany(mappedBy = "company")
    private List<Contact> contacts = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "company")
    private List<Lead> leads = new ArrayList<>();
}
