package com.customer.relationship.and.sales.lead.management.system.demo.service;

import com.customer.relationship.and.sales.lead.management.system.demo.dto.ApiModels.ActivityData;
import com.customer.relationship.and.sales.lead.management.system.demo.exception.ResourceNotFoundException;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Activity;
import com.customer.relationship.and.sales.lead.management.system.demo.model.Lead;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.ActivityRepository;
import com.customer.relationship.and.sales.lead.management.system.demo.repository.LeadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ActivityService {

    private final ActivityRepository activities;
    private final LeadRepository leads;

    public ActivityService(ActivityRepository activities, LeadRepository leads) {
        this.activities = activities;
        this.leads = leads;
    }

    @Transactional(readOnly = true)
    public List<ActivityData> findAll() {
        return activities.findAll().stream().map(ActivityService::toData).toList();
    }

    @Transactional(readOnly = true)
    public ActivityData findById(Long id) {
        return toData(getActivity(id));
    }

    public ActivityData create(ActivityData data) {
        Activity activity = new Activity();
        apply(activity, data);
        return toData(activities.save(activity));
    }

    public ActivityData update(Long id, ActivityData data) {
        Activity activity = getActivity(id);
        apply(activity, data);
        return toData(activities.save(activity));
    }

    public void delete(Long id) {
        activities.delete(getActivity(id));
    }

    private Activity getActivity(Long id) {
        return activities.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity " + id + " was not found."));
    }

    private void apply(Activity activity, ActivityData data) {
        Lead lead = leads.findById(data.leadId())
                .orElseThrow(() -> new ResourceNotFoundException("Lead " + data.leadId() + " was not found."));
        activity.setLead(lead);
        activity.setActivityType(data.activityType());
        activity.setSubject(data.subject().trim());
        activity.setDueDate(data.dueDate());
        activity.setCompletedDate(data.completedDate());
        activity.setOutcome(data.outcome());
        activity.setNotes(data.notes());
    }

    private static ActivityData toData(Activity activity) {
        return new ActivityData(
                activity.getActivityId(),
                activity.getLead().getLeadId(),
                activity.getActivityType(),
                activity.getSubject(),
                activity.getDueDate(),
                activity.getCompletedDate(),
                activity.getOutcome(),
                activity.getNotes()
        );
    }
}
