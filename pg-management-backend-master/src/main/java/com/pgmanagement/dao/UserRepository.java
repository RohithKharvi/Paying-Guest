package com.pgmanagement.dao;

import com.pgmanagement.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    List<UserEntity> findByLocation(String location);
    List<UserEntity> findByCollegeName(String collegeName);
    List<UserEntity> findByHobbiesContaining(String hobby);
    
    @Query("SELECT u FROM UserEntity u WHERE u.id <> :userId")
    List<UserEntity> findAllExceptCurrentUser(Long userId);
}