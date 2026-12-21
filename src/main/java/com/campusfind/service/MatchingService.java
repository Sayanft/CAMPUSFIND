package com.campusfind.service;

import com.campusfind.model.ItemReport;
import org.springframework.stereotype.Service;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {
    public record MatchSuggestion(ItemReport lost, ItemReport found, int score, String reason) {}

    public List<MatchSuggestion> suggest(List<ItemReport> reports) {
        List<MatchSuggestion> matches = new ArrayList<>();
        List<ItemReport> lost = reports.stream().filter(r -> "LOST".equals(r.getReportType()) && "OPEN".equals(r.getStatus())).toList();
        List<ItemReport> found = reports.stream().filter(r -> "FOUND".equals(r.getReportType()) && "OPEN".equals(r.getStatus())).toList();
        for (ItemReport a : lost) for (ItemReport b : found) {
            int category = a.getCategory().equalsIgnoreCase(b.getCategory()) ? 30 : 0;
            Set<String> aWords = words(a.getTitle() + " " + a.getDescription());
            Set<String> bWords = words(b.getTitle() + " " + b.getDescription());
            long common = aWords.stream().filter(bWords::contains).count();
            int words = (int)Math.min(30, common * 10);
            String al = a.getLocation().toLowerCase(Locale.ROOT), bl = b.getLocation().toLowerCase(Locale.ROOT);
            int location = (al.equals(bl) || al.contains(bl) || bl.contains(al)) ? 20 : 0;
            long days = Math.abs(ChronoUnit.DAYS.between(a.getEventDate(), b.getEventDate()));
            int date = days <= 1 ? 20 : days <= 3 ? 15 : days <= 7 ? 10 : days <= 14 ? 5 : 0;
            int score = Math.min(100, category + words + location + date);
            if (score >= 30) {
                String reason = (category > 0 ? "Same category · " : "") + common + " shared keywords · " + (days + " day(s) apart");
                matches.add(new MatchSuggestion(a, b, score, reason));
            }
        }
        matches.sort(Comparator.comparingInt(MatchSuggestion::score).reversed());
        return matches.stream().limit(12).collect(Collectors.toList());
    }

    private Set<String> words(String value) {
        return Arrays.stream(value.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9 ]", " ").split("\\s+"))
            .filter(w -> w.length() > 2 && !Set.of("the","and","with","from","near","for","was","are","this","that").contains(w))
            .collect(Collectors.toSet());
    }
}
