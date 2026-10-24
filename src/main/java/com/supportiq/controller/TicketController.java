package com.supportiq.controller;

import com.supportiq.dto.TicketResponseDTO;
import com.supportiq.dto.TicketStatusUpdateDTO;
import com.supportiq.entity.Ticket;
import com.supportiq.entity.User;
import com.supportiq.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    public TicketResponseDTO createTicket(@Valid @RequestBody Ticket ticket) {

        Ticket savedTicket = ticketService.saveTicket(ticket);

        return convertToDTO(savedTicket);
    }

    @GetMapping
    public List<TicketResponseDTO> getAllTickets() {

        return ticketService.getAllTickets()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @PutMapping("/{id}/status")
    public TicketResponseDTO updateTicketStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusUpdateDTO request) {

        Ticket updatedTicket = ticketService.updateTicketStatus(
                id,
                request.getStatus()
        );

        return convertToDTO(updatedTicket);
    }

    @PutMapping("/{ticketId}/user/{userId}")
    public TicketResponseDTO assignUserToTicket(
            @PathVariable Long ticketId,
            @PathVariable Long userId) {

        Ticket updatedTicket = ticketService.assignUserToTicket(
                ticketId,
                userId
        );

        return convertToDTO(updatedTicket);
    }

    private TicketResponseDTO convertToDTO(Ticket ticket) {

        User user = ticket.getUser();

        Long userId = null;
        String userName = null;

        if (user != null) {
            userId = user.getId();
            userName = user.getName();
        }

        return new TicketResponseDTO(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getPriority(),
                ticket.getStatus(),
                userId,
                userName
        );
    }
}