package com.pgmanagement.dao;

import com.pgmanagement.entity.RoommateMatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RoommateMatchDAO extends JpaRepository<RoommateMatch, Long> {
    @Query("SELECT rm FROM RoommateMatch rm WHERE rm.propertyId = :propertyId AND rm.roomId = :roomId")
    List<RoommateMatch> findByPropertyIdAndRoomId(
        @Param("propertyId") Long propertyId, 
        @Param("roomId") Long roomId);
    
    @Query("SELECT rm FROM RoommateMatch rm WHERE rm.guest1Id = :guest1Id OR rm.guest2Id = :guest2Id")
    List<RoommateMatch> findByGuest1IdOrGuest2Id(
        @Param("guest1Id") Long guest1Id, 
        @Param("guest2Id") Long guest2Id);
    
    @Query("SELECT CASE WHEN COUNT(rm) > 0 THEN true ELSE false END FROM RoommateMatch rm WHERE rm.guest1Id = :guest1Id AND rm.guest2Id = :guest2Id AND rm.propertyId = :propertyId AND rm.roomId = :roomId")
    boolean existsByGuest1IdAndGuest2IdAndPropertyIdAndRoomId(
        @Param("guest1Id") Long guest1Id, 
        @Param("guest2Id") Long guest2Id, 
        @Param("propertyId") Long propertyId, 
        @Param("roomId") Long roomId);
}