package com.employeemanagement.security.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.security.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByEmployeeId(String employeeId);

    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.firstName = :firstName, u.lastName = :lastName WHERE u.employeeId = :employeeId")
    void updateNameByEmployeeId(@Param("employeeId") String employeeId,
            @Param("firstName") String firstName,
            @Param("lastName") String lastName);

    List<User> findByRole(String role);

    boolean existsByEmail(String email);

    @Modifying
    @Transactional
    void deleteByEmployeeId(String employeeId);
}