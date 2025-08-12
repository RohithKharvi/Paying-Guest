package com.pgmanagement.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pgmanagement.dao.PropertySharedRoomBedDetailDao;
import com.pgmanagement.entity.PropertySharedRoomBedDetail;
import com.pgmanagement.entity.PropertyRoomDetail;

@Service
public class PropertySharedRoomBedDetailServiceImpl implements PropertySharedRoomBedDetailService {

    @Autowired
    private PropertySharedRoomBedDetailDao propertySharedRoomBedDetailDao;

    @Override
    public PropertySharedRoomBedDetail addSharedBed(PropertySharedRoomBedDetail propertySharedRoomBedDetail) {
        return propertySharedRoomBedDetailDao.save(propertySharedRoomBedDetail);
    }

    @Override
    public PropertySharedRoomBedDetail getBedById(int bedId) {
        Optional<PropertySharedRoomBedDetail> bed = propertySharedRoomBedDetailDao.findById(bedId);
        return bed.orElse(null);
    }

    @Override
    public void deleteBed(PropertySharedRoomBedDetail bed) {
        propertySharedRoomBedDetailDao.delete(bed);
    }

    @Override
    public List<PropertySharedRoomBedDetail> getAllBedsByRoomDetail(PropertyRoomDetail roomDetail) {
        return propertySharedRoomBedDetailDao.findByRoomDetail(roomDetail);
    }
}