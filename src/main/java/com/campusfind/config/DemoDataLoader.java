package com.campusfind.config;

import com.campusfind.model.ItemReport;
import com.campusfind.repository.ItemReportRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDate;

@Configuration
public class DemoDataLoader {
    @Bean
    CommandLineRunner loadDemoReports(ItemReportRepository repo) {
        return args -> {
            if (repo.count() > 0) return;
            add(repo,"LOST","Black key ring","Keys","Three silver keys with a small black rubber loop.","Central Library",-2,"Aarav Sen","aarav.demo@campus.test",null,null);
            add(repo,"FOUND","Keys with black loop","Keys","Small black loop attached to three silver keys.","Central Library",-1,"Mira Roy","mira.demo@campus.test","What colour is the loop?","Black");
            add(repo,"LOST","Blue water bottle","Bottle","Matte blue bottle with a white sticker near the base.","Main Auditorium",-3,"Riya Das","riya.demo@campus.test",null,null);
            add(repo,"FOUND","Blue steel bottle","Bottle","Blue bottle with a pale sticker at the bottom.","Main Auditorium",-2,"Kabir Paul","kabir.demo@campus.test","What is printed on the sticker?","Stay Hydrated");
            add(repo,"LOST","Wireless headphones","Electronics","Black over-ear wireless headphones in a hard case.","Computer Lab 2",-1,"Ishita Sen","ishita.demo@campus.test",null,null);
            add(repo,"FOUND","Black headphones case","Electronics","Black headphones kept inside a hard carrying case.","Computer Lab 2",0,"Dev Ghosh","dev.demo@campus.test","What is inside the case pocket?","A small blue cleaning cloth");
            add(repo,"LOST","Student identity card","ID Card","University ID card with a blue lanyard.","Cafeteria",-4,"Neel Roy","neel.demo@campus.test",null,null);
            add(repo,"FOUND","Campus ID with blue strap","ID Card","Student identity card attached to a blue strap.","Cafeteria",-3,"Tara Bose","tara.demo@campus.test","What is the last digit on the card?","7");
            add(repo,"LOST","Silver wrist watch","Accessories","Round silver watch with a dark face.","Sports Ground",-5,"Arjun Dey","arjun.demo@campus.test",null,null);
            add(repo,"FOUND","Round silver watch","Accessories","Silver wrist watch with a black round dial.","Sports Ground",-4,"Anika Pal","anika.demo@campus.test","What colour is the dial?","Black");
        };
    }
    private void add(ItemReportRepository repo, String type, String title, String category, String description,
                     String location, int days, String name, String email, String question, String answer) {
        ItemReport r = new ItemReport(); r.setReportType(type); r.setTitle(title); r.setCategory(category);
        r.setDescription(description); r.setLocation(location); r.setEventDate(LocalDate.now().plusDays(days));
        r.setReporterName(name); r.setReporterEmail(email); r.setVerificationQuestion(question);
        r.setVerificationAnswer(answer); r.setSampleData(true); r.setStatus("OPEN"); repo.save(r);
    }
}
