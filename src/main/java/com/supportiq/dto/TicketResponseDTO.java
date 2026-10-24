package com.supportiq.dto;

import com.supportiq.enums.TicketStatus;

public class TicketResponseDTO {

    private Long id;
    private String title;
    private String description;
    private String priority;
    private TicketStatus status;

    private Long userId;
    private String userName;

    public TicketResponseDTO(
            Long id,
            String title,
            String description,
            String priority,
            TicketStatus status,
            Long userId,
            String userName) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.priority = priority;
        this.status = status;
        this.userId = userId;
        this.userName = userName;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getPriority() {
        return priority;
    }

    public TicketStatus getStatus() {
        return status;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserName() {
        return userName;
    }
}