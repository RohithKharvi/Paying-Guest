package com.pgmanagement.service;

import com.pgmanagement.dao.GuestDao;
import com.pgmanagement.dao.RoommateMatchDAO;
import com.pgmanagement.dao.RoommatePreferenceDAO;
import com.pgmanagement.dto.RoommateMatchDTO;
import com.pgmanagement.dto.RoommatePreferenceDTO;
import com.pgmanagement.entity.Guest;
import com.pgmanagement.entity.RoommateMatch;
import com.pgmanagement.entity.RoommatePreference;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class RoommateService {

    @Autowired
    private RoommatePreferenceDAO preferenceDAO;
    
    @Autowired
    private RoommateMatchDAO matchDAO;
    
    @Autowired
    private GuestDao guestDAO;

    public RoommatePreference savePreferences(RoommatePreferenceDTO preferenceDTO) {
        if (preferenceDTO.getGuestId() == null || preferenceDTO.getPropertyId() == null || preferenceDTO.getRoomId() == null) {
            throw new IllegalArgumentException("Guest ID, Property ID, and Room ID are required");
        }

        if (preferenceDAO.existsByGuestIdAndPropertyIdAndRoomId(
                preferenceDTO.getGuestId(), 
                preferenceDTO.getPropertyId(), 
                preferenceDTO.getRoomId())) {
            throw new IllegalArgumentException("Preferences already submitted for this room");
        }
        
        RoommatePreference preference = new RoommatePreference();
        preference.setGuestId(preferenceDTO.getGuestId());
        preference.setPropertyId(preferenceDTO.getPropertyId());
        preference.setRoomId(preferenceDTO.getRoomId());
        preference.setOccupationType(preferenceDTO.getOccupationType());
        preference.setInstitutionName(preferenceDTO.getInstitutionName());
        preference.setLocation(preferenceDTO.getLocation());
        preference.setHobbies(preferenceDTO.getHobbies());
        
        RoommatePreference savedPreference = preferenceDAO.save(preference);
        checkForMatches(savedPreference);
        return savedPreference;
    }

    private void checkForMatches(RoommatePreference newPreference) {
        List<RoommatePreference> otherPreferences = preferenceDAO
                .findByPropertyIdAndRoomId(newPreference.getPropertyId(), newPreference.getRoomId())
                .stream()
                .filter(p -> !p.getGuestId().equals(newPreference.getGuestId()))
                .collect(Collectors.toList());
        
        for (RoommatePreference otherPreference : otherPreferences) {
            int matchScore = calculateMatchScore(newPreference, otherPreference);
            
            if (matchScore > 50) {
                RoommateMatch match = new RoommateMatch();
                match.setGuest1Id(newPreference.getGuestId());
                match.setGuest2Id(otherPreference.getGuestId());
                match.setPropertyId(newPreference.getPropertyId());
                match.setRoomId(newPreference.getRoomId());
                match.setMatchScore(matchScore);
                
                if (!matchDAO.existsByGuest1IdAndGuest2IdAndPropertyIdAndRoomId(
                        newPreference.getGuestId(),
                        otherPreference.getGuestId(),
                        newPreference.getPropertyId(),
                        newPreference.getRoomId())) {
                    matchDAO.save(match);
                }
            }
        }
    }

    private int calculateMatchScore(RoommatePreference pref1, RoommatePreference pref2) {
        int score = 0;
        
        if (pref1.getOccupationType().equals(pref2.getOccupationType())) {
            score += 30;
        }
        
        if (pref1.getInstitutionName().equalsIgnoreCase(pref2.getInstitutionName())) {
            score += 30;
        }
        
        if (pref1.getLocation().equalsIgnoreCase(pref2.getLocation())) {
            score += 30;
        }
        
        String[] hobbies1 = pref1.getHobbies().toLowerCase().split(",");
        String[] hobbies2 = pref2.getHobbies().toLowerCase().split(",");
        
        for (String hobby1 : hobbies1) {
            for (String hobby2 : hobbies2) {
                if (hobby1.trim().equals(hobby2.trim())) {
                    score += 5;
                    break;
                }
            }
        }
        
        return Math.min(score, 100);
    }

    public List<RoommateMatchDTO> getMatchesForGuest(Long guestId, Long propertyId, Long roomId) {
        // Validate input parameters
        if (guestId == null) {
            throw new IllegalArgumentException("Guest ID cannot be null");
        }
        if (propertyId == null) {
            throw new IllegalArgumentException("Property ID cannot be null");
        }
        if (roomId == null) {
            throw new IllegalArgumentException("Room ID cannot be null");
        }

        // Get all matches for the specified property and room
        List<RoommateMatch> matches = matchDAO.findByPropertyIdAndRoomId(propertyId, roomId)
                .stream()
                .filter(m -> m.getGuest1Id().equals(guestId) || m.getGuest2Id().equals(guestId))
                .collect(Collectors.toList());
        
        List<RoommateMatchDTO> result = new ArrayList<>();
        
        // Process each match
        for (RoommateMatch match : matches) {
            Long otherGuestId = match.getGuest1Id().equals(guestId) 
                    ? match.getGuest2Id() 
                    : match.getGuest1Id();
            
            Guest otherGuest = guestDAO.findById(otherGuestId)
                    .orElseThrow(() -> new IllegalArgumentException("Guest not found with ID: " + otherGuestId));
            
            RoommatePreference otherPreference = preferenceDAO
                    .findByGuestIdAndPropertyIdAndRoomId(otherGuestId, propertyId, roomId);
            
            if (otherPreference != null) {
                RoommateMatchDTO dto = new RoommateMatchDTO();
                dto.setGuestName(otherGuest.getFullName());
                dto.setGuestId(otherGuest.getId());
                dto.setOccupationType(otherPreference.getOccupationType());
                dto.setInstitutionName(otherPreference.getInstitutionName());
                dto.setLocation(otherPreference.getLocation());
                dto.setHobbies(otherPreference.getHobbies());
                dto.setMatchScore(match.getMatchScore());
            
                
                result.add(dto);
            }
        }
        
        return result;
    }
}