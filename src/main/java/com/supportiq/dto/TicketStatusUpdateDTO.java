package com.supportiq.dto;

import com.supportiq.enums.TicketStatus;
import jakarta.validation.constraints.NotNull;

public class TicketStatusUpdateDTO {

    @NotNull
    private TicketStatus status;

    public TicketStatusUpdateDTO() {
    }

    public TicketStatus getStatus() {
        return status;
    }

    public void setStatus(TicketStatus status) {
        this.status = status;
    }
}