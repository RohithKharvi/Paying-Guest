package com.pgmanagement.entity;


import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import java.util.Date;

import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;


@Entity
@Table(name = "roommate_matches")
public class RoommateMatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "guest1_id")
    private Long guest1Id;
    
    @Column(name = "guest2_id")
    private Long guest2Id;
    
    @Column(name = "property_id")
    private Long propertyId;
    
    @Column(name = "room_id")
    private Long roomId;
    
    @Column(name = "match_score")
    private int matchScore;
    
    @Column(name = "matched_at")
    private Date matchedAt = new Date();
    
    

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getGuest1Id() { return guest1Id; }
    public void setGuest1Id(Long guest1Id) { this.guest1Id = guest1Id; }
    public Long getGuest2Id() { return guest2Id; }
    public void setGuest2Id(Long guest2Id) { this.guest2Id = guest2Id; }
    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }
    public Long getRoomId() { return roomId; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }
    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }
    public Date getMatchedAt() { return matchedAt; }
    public void setMatchedAt(Date matchedAt) { this.matchedAt = matchedAt; }
}