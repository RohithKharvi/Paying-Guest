package com.pgmanagement.dao;

import com.pgmanagement.entity.RoommatePreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RoommatePreferenceDAO extends JpaRepository<RoommatePreference, Long> {
    @Query("SELECT rp FROM RoommatePreference rp WHERE rp.propertyId = :propertyId AND rp.roomId = :roomId")
    List<RoommatePreference> findByPropertyIdAndRoomId(@Param("propertyId") Long propertyId, @Param("roomId") Long roomId);
    
    @Query("SELECT rp FROM RoommatePreference rp WHERE rp.guestId = :guestId AND rp.propertyId = :propertyId AND rp.roomId = :roomId")
    RoommatePreference findByGuestIdAndPropertyIdAndRoomId(
        @Param("guestId") Long guestId, 
        @Param("propertyId") Long propertyId, 
        @Param("roomId") Long roomId);
    
    @Query("SELECT CASE WHEN COUNT(rp) > 0 THEN true ELSE false END FROM RoommatePreference rp WHERE rp.guestId = :guestId AND rp.propertyId = :propertyId AND rp.roomId = :roomId")
    boolean existsByGuestIdAndPropertyIdAndRoomId(
        @Param("guestId") Long guestId, 
        @Param("propertyId") Long propertyId, 
        @Param("roomId") Long roomId);
}