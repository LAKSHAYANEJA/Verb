package com.devflow.repository;

import com.devflow.dto.ActivityLogResponse;
import com.devflow.entity.ActivityLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByTaskIdOrderByCreatedAtDesc(Long taskId);

    @Query("""
        SELECT new com.devflow.dto.ActivityLogResponse$ProjectEntry(
            a.id, t.id, t.title, act.name, a.action, a.oldValue, a.newValue, a.createdAt
        )
        FROM ActivityLog a
        JOIN a.task t
        JOIN a.actor act
        WHERE t.project.id = :projectId
        ORDER BY a.createdAt DESC, a.id DESC
    """)
    List<ActivityLogResponse.ProjectEntry> findProjectActivity(@Param("projectId") Long projectId, Pageable pageable);
}