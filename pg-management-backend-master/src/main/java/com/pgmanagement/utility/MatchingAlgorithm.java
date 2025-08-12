package com.pgmanagement.utility;

import com.pgmanagement.entity.UserEntity;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class MatchingAlgorithm {

    public double calculateMatchScore(UserEntity user1, UserEntity user2) {
        double score = 0.0;
        
        // Location match (40% weight)
        if (user1.getLocation().equalsIgnoreCase(user2.getLocation())) {
            score += 0.4;
        }
        
        // College match (30% weight)
        if (user1.getCollegeName().equalsIgnoreCase(user2.getCollegeName())) {
            score += 0.3;
        }
        
        // Hobbies match (30% weight)
        Set<String> user1Hobbies = Arrays.stream(user1.getHobbies().split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .collect(Collectors.toSet());
        
        Set<String> user2Hobbies = Arrays.stream(user2.getHobbies().split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .collect(Collectors.toSet());
        
        // Calculate Jaccard similarity for hobbies
        Set<String> intersection = new HashSet<>(user1Hobbies);
        intersection.retainAll(user2Hobbies);
        
        Set<String> union = new HashSet<>(user1Hobbies);
        union.addAll(user2Hobbies);
        
        double hobbySimilarity = union.isEmpty() ? 0 : (double) intersection.size() / union.size();
        score += hobbySimilarity * 0.3;
        
        return score;
    }
}