package com.employeemanagement.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.service.SearchService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:3030", "http://localhost:5173",
        "http://localhost:5174", "http://localhost:5175", "http://localhost:5176" }, allowCredentials = "true")
@Slf4j
public class SearchController {

    @Autowired
    private SearchService searchService;

    @GetMapping
    public ResponseEntity<Map<String, List<Map<String, Object>>>> search(@RequestParam String keyword) {
        if (keyword == null || keyword.trim().length() < 2) {
            return ResponseEntity.badRequest().build();
        }
        log.info("Global search for keyword: {}", keyword);
        return ResponseEntity.ok(searchService.globalSearch(keyword));
    }
}
