package com.mycompany.myapp.domain;

import static com.mycompany.myapp.domain.CarTestSamples.*;
import static com.mycompany.myapp.domain.EquipmentTestSamples.*;
import static com.mycompany.myapp.domain.InsuranceTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.mycompany.myapp.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class CarTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Car.class);
        Car car1 = getCarSample1();
        Car car2 = new Car();
        assertThat(car1).isNotEqualTo(car2);

        car2.setId(car1.getId());
        assertThat(car1).isEqualTo(car2);

        car2 = getCarSample2();
        assertThat(car1).isNotEqualTo(car2);
    }

    @Test
    void insuranceTest() {
        Car car = getCarRandomSampleGenerator();
        Insurance insuranceBack = getInsuranceRandomSampleGenerator();

        car.setInsurance(insuranceBack);
        assertThat(car.getInsurance()).isEqualTo(insuranceBack);

        car.insurance(null);
        assertThat(car.getInsurance()).isNull();
    }

    @Test
    void equipmentTest() {
        Car car = getCarRandomSampleGenerator();
        Equipment equipmentBack = getEquipmentRandomSampleGenerator();

        car.addEquipment(equipmentBack);
        assertThat(car.getEquipments()).containsOnly(equipmentBack);

        car.removeEquipment(equipmentBack);
        assertThat(car.getEquipments()).doesNotContain(equipmentBack);

        car.equipments(new HashSet<>(Set.of(equipmentBack)));
        assertThat(car.getEquipments()).containsOnly(equipmentBack);

        car.setEquipments(new HashSet<>());
        assertThat(car.getEquipments()).doesNotContain(equipmentBack);
    }
}
