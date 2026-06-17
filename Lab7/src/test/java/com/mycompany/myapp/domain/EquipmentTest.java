package com.mycompany.myapp.domain;

import static com.mycompany.myapp.domain.CarTestSamples.*;
import static com.mycompany.myapp.domain.EquipmentTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.mycompany.myapp.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class EquipmentTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Equipment.class);
        Equipment equipment1 = getEquipmentSample1();
        Equipment equipment2 = new Equipment();
        assertThat(equipment1).isNotEqualTo(equipment2);

        equipment2.setId(equipment1.getId());
        assertThat(equipment1).isEqualTo(equipment2);

        equipment2 = getEquipmentSample2();
        assertThat(equipment1).isNotEqualTo(equipment2);
    }

    @Test
    void carTest() {
        Equipment equipment = getEquipmentRandomSampleGenerator();
        Car carBack = getCarRandomSampleGenerator();

        equipment.addCar(carBack);
        assertThat(equipment.getCars()).containsOnly(carBack);
        assertThat(carBack.getEquipments()).containsOnly(equipment);

        equipment.removeCar(carBack);
        assertThat(equipment.getCars()).doesNotContain(carBack);
        assertThat(carBack.getEquipments()).doesNotContain(equipment);

        equipment.cars(new HashSet<>(Set.of(carBack)));
        assertThat(equipment.getCars()).containsOnly(carBack);
        assertThat(carBack.getEquipments()).containsOnly(equipment);

        equipment.setCars(new HashSet<>());
        assertThat(equipment.getCars()).doesNotContain(carBack);
        assertThat(carBack.getEquipments()).doesNotContain(equipment);
    }
}
