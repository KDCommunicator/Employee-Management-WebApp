package com.employeemanagement.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.SalaryStructure;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.SalaryStructureRepository;

@Service
public class SalaryStructureService {

    @Autowired
    private SalaryStructureRepository salaryStructureRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<SalaryStructure> getAll() {
        List<SalaryStructure> structures = salaryStructureRepository.findAll();
        for (SalaryStructure s : structures) {
            populateStructureFields(s);
        }
        return structures;
    }

    public Optional<SalaryStructure> getById(Long id) {
        if (id == null)
            return Optional.empty();
        return salaryStructureRepository.findById(id).map(s -> {
            populateStructureFields(s);
            return s;
        });
    }

    private void populateStructureFields(SalaryStructure s) {
        Long id = s.getId();
        s.setEmployeeCount(employeeRepository.countBySalaryStructureId(id).intValue());
        List<Employee> employees = employeeRepository.findBySalaryStructureId(id);
        s.setSelectedEmployeeIds(employees.stream()
                .map(Employee::getEmployeeId)
                .collect(java.util.stream.Collectors.toList()));
    }

    @org.springframework.transaction.annotation.Transactional
    public SalaryStructure create(SalaryStructure salaryStructure) {
        if (salaryStructure == null)
            return null;
        SalaryStructure saved = salaryStructureRepository.save(salaryStructure);
        if (salaryStructure.getSelectedEmployeeIds() != null && !salaryStructure.getSelectedEmployeeIds().isEmpty()) {
            assignEmployeesToStructure(saved.getId(), salaryStructure.getSelectedEmployeeIds());
        }
        return saved;
    }

    @org.springframework.transaction.annotation.Transactional
    public SalaryStructure update(Long id, SalaryStructure salaryStructure) {
        if (id == null || salaryStructure == null)
            return null;
        if (salaryStructureRepository.existsById(id)) {
            salaryStructure.setId(id);
            SalaryStructure saved = salaryStructureRepository.save(salaryStructure);
            if (salaryStructure.getSelectedEmployeeIds() != null) {
                // Clear old assignments first if needed (optional depending on UX)
                // For now, let's just add the new ones, or should we reset?
                // User said "specify who is in that salary grade", implying a total set.
                // Resetting is safer for a "specify set" UX.
                resetEmployeesForStructure(saved.getId());
                assignEmployeesToStructure(saved.getId(), salaryStructure.getSelectedEmployeeIds());
            }
            return saved;
        }
        return null;
    }

    private void assignEmployeesToStructure(Long structureId, List<String> employeeIds) {
        for (String empId : employeeIds) {
            employeeRepository.findByEmployeeId(empId).ifPresent(emp -> {
                emp.setSalaryStructureId(structureId);
                employeeRepository.save(emp);
            });
        }
    }

    private void resetEmployeesForStructure(Long structureId) {
        List<Employee> employees = employeeRepository.findBySalaryStructureId(structureId);
        for (Employee emp : employees) {
            emp.setSalaryStructureId(null);
            employeeRepository.save(emp);
        }
    }

    public void delete(Long id) {
        if (id != null) {
            // Also reset employees referring to this structure
            resetEmployeesForStructure(id);
            salaryStructureRepository.deleteById(id);
        }
    }
}
