package com.customer.relationship.and.sales.lead.management.system.demo.dto;

import com.customer.relationship.and.sales.lead.management.system.demo.model.ActivityType;
import com.customer.relationship.and.sales.lead.management.system.demo.model.CompanyStatus;
import com.customer.relationship.and.sales.lead.management.system.demo.model.LeadRating;
import com.customer.relationship.and.sales.lead.management.system.demo.model.LeadStatus;
import com.customer.relationship.and.sales.lead.management.system.demo.model.OpportunityStage;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class ApiModels {

    private ApiModels() {
    }

    public record CompanyData(
            Long companyId,
            @NotBlank String companyName,
            @NotBlank String industry,
            @URL @Size(max = 2048) String website,
            @NotBlank String city,
            @NotBlank @Pattern(regexp = "\\d{10,15}", message = "must contain 10 to 15 digits") String phone,
            CompanyStatus status
    ) {
    }

    public record ContactData(
            Long contactId,
            @NotNull Long companyId,
            @NotBlank String firstName,
            @NotBlank String lastName,
            String designation,
            @NotBlank @Email String email,
            @NotBlank String phone
    ) {
    }

    public record LeadData(
            Long leadId,
            @NotBlank String leadSource,
            @NotNull Long companyId,
            Long contactId,
            @NotBlank String assignedTo,
            LocalDate createdDate,
            LeadStatus status,
            LeadRating rating,
            String notes
    ) {
    }

    public record ActivityData(
            Long activityId,
            @NotNull Long leadId,
            @NotNull ActivityType activityType,
            @NotBlank String subject,
            @NotNull LocalDateTime dueDate,
            LocalDateTime completedDate,
            String outcome,
            String notes
    ) {
    }

    public record OpportunityData(
            Long opportunityId,
            @NotNull Long leadId,
            @NotBlank String opportunityName,
            @NotNull @DecimalMin(value = "0.0", inclusive = false) @Digits(integer = 10, fraction = 2)
            BigDecimal estimatedValue,
            @NotNull LocalDate expectedCloseDate,
            OpportunityStage stage,
            @Min(0) @Max(100) Integer probability
    ) {
    }
}
