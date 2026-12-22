package com.todolist;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchCondition;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.ConditionEvents;
import com.tngtech.archunit.lang.SimpleConditionEvent;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

@AnalyzeClasses(packages = "com.todolist", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule domainDependsOnNothingOutside = noClasses().that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage("..application..", "..infrastructure..",
                    "..presentation..", "org.springframework..", "jakarta..");

    @ArchTest
    static final ArchRule applicationIsFrameworkFree = noClasses().that().resideInAPackage("..application..")
            .should().dependOnClassesThat().resideInAnyPackage("..infrastructure..", "..presentation..",
                    "org.springframework..", "jakarta..");

    @ArchTest
    static final ArchRule presentationDoesNotUseInfrastructure = noClasses().that().resideInAPackage("..presentation..")
            .should().dependOnClassesThat().resideInAPackage("..infrastructure..");

    private static final Pattern FEATURE = Pattern.compile("com\\.todolist\\.feature\\.([^.]+)\\.([^.]+)");

    @ArchTest
    static final ArchRule featuresOnlyUseOtherFeaturesDomain = classes().that().resideInAPackage("com.todolist.feature..")
            .should(new ArchCondition<>("depend on another feature only through its domain") {
                @Override
                public void check(com.tngtech.archunit.core.domain.JavaClass item, ConditionEvents events) {
                    Matcher own = FEATURE.matcher(item.getPackageName());
                    if (!own.find()) return;
                    item.getDirectDependenciesFromSelf().forEach(dep -> {
                        Matcher target = FEATURE.matcher(dep.getTargetClass().getPackageName());
                        if (target.find() && !target.group(1).equals(own.group(1)) && !target.group(2).equals("domain")) {
                            events.add(SimpleConditionEvent.violated(dep, dep.getDescription()));
                        }
                    });
                }
            });

    @ArchTest
    static final ArchRule sharedDoesNotDependOnFeatures = noClasses().that().resideInAPackage("com.todolist.shared..")
            .should().dependOnClassesThat().resideInAPackage("com.todolist.feature..");
}
