package com.pgmanagement.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pgmanagement.entity.PropertySharedRoomBedDetail;
import com.pgmanagement.entity.PropertyRoomDetail;

@Repository
public interface PropertySharedRoomBedDetailDao extends JpaRepository<PropertySharedRoomBedDetail, Integer> {

    // Custom query to find beds by room detail
    List<PropertySharedRoomBedDetail> findByRoomDetail(PropertyRoomDetail roomDetail);
    
    // Explicitly declare findById for better type safety
    Optional<PropertySharedRoomBedDetail> findById(int bedId);
}