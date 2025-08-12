package com.pgmanagement.service;

import java.util.List;

import com.pgmanagement.entity.PropertySharedRoomBedDetail;
import com.pgmanagement.entity.PropertyRoomDetail;

public interface PropertySharedRoomBedDetailService {

    PropertySharedRoomBedDetail addSharedBed(PropertySharedRoomBedDetail propertySharedRoomBedDetail);
    
    PropertySharedRoomBedDetail getBedById(int bedId);
    
    void deleteBed(PropertySharedRoomBedDetail bed);
    
    List<PropertySharedRoomBedDetail> getAllBedsByRoomDetail(PropertyRoomDetail roomDetail);

}