package com.employeemanagement.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Position;
import com.employeemanagement.repository.PositionRepository;

@Service
public class PositionService {

    @Autowired
    private PositionRepository positionRepository;

    @Autowired
    private SalaryStructureService salaryStructureService;

    public List<Position> getAllPositions() {
        return positionRepository.findAll();
    }

    public Position getPositionById(Long id) {
        if (id == null)
            return null;
        return positionRepository.findById(id).orElse(null);
    }

    public List<Position> getPositionsByDepartment(Long departmentId) {
        return positionRepository.findByDepartmentId(departmentId);
    }

    public Position createPosition(Position position) {
        if (position == null)
            throw new IllegalArgumentException("Position cannot be null");
        Position savedPosition = positionRepository.save(position);
        if (position.getSalaryGrade() != null && !position.getSalaryGrade().isEmpty()) {
            createSalaryGradeFromPosition(savedPosition);
        }
        return savedPosition;
    }

    private void createSalaryGradeFromPosition(Position position) {
        com.employeemanagement.model.SalaryStructure structure = new com.employeemanagement.model.SalaryStructure();
        structure.setGrade(position.getSalaryGrade());
        structure.setMinSalary(position.getSalaryRangeMin());
        structure.setMaxSalary(position.getSalaryRangeMax());
        structure.setDescription("Automatic grade for " + position.getTitle());
        // Benefits could be empty or mapped from somewhere else if needed
        salaryStructureService.create(structure);
    }

    public Position updatePosition(Long id, Position positionDetails) {
        if (id == null || positionDetails == null)
            throw new IllegalArgumentException("ID and PositionDetails cannot be null");
        return positionRepository.findById(id).map(position -> {
            position.setTitle(positionDetails.getTitle());
            position.setDepartmentId(positionDetails.getDepartmentId());
            position.setEmploymentType(positionDetails.getEmploymentType());
            position.setSalaryRangeMin(positionDetails.getSalaryRangeMin());
            position.setSalaryRangeMax(positionDetails.getSalaryRangeMax());
            position.setLevel(positionDetails.getLevel());
            position.setStatus(positionDetails.getStatus());
            position.setDescription(positionDetails.getDescription());
            position.setRequirements(positionDetails.getRequirements());
            position.setResponsibilities(positionDetails.getResponsibilities());
            position.setSalaryGrade(positionDetails.getSalaryGrade());
            Position updated = positionRepository.save(position);
            if (updated.getSalaryGrade() != null && !updated.getSalaryGrade().isEmpty()) {
                createSalaryGradeFromPosition(updated);
            }
            return updated;
        }).orElseThrow(() -> new RuntimeException("Position not found with id: " + id));
    }

    public void deletePosition(Long id) {
        if (id == null)
            return;
        positionRepository.findById(id).ifPresent(positionRepository::delete);
    }
}
