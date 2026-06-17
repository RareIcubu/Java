package com.mycompany.myapp.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mycompany.myapp.domain.enumeration.CarType;
import jakarta.validation.constraints.*;
import java.io.Serial;
import java.io.Serializable;
import java.util.HashSet;
import java.util.Set;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

/**
 * A Car.
 */
@Table("car")
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Car implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @Column("id")
    private Long id;

    @NotNull
    @Column("brand")
    private String brand;

    @NotNull
    @Column("model")
    private String model;

    @NotNull
    @Column("daily_rate")
    private Float dailyRate;

    @NotNull
    @Column("car_type")
    private CarType carType;

    @org.springframework.data.annotation.Transient
    private Insurance insurance;

    @org.springframework.data.annotation.Transient
    @JsonIgnoreProperties(value = { "cars" }, allowSetters = true)
    private Set<Equipment> equipments = new HashSet<>();

    @Column("insurance_id")
    private Long insuranceId;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Car id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBrand() {
        return this.brand;
    }

    public Car brand(String brand) {
        this.setBrand(brand);
        return this;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return this.model;
    }

    public Car model(String model) {
        this.setModel(model);
        return this;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Float getDailyRate() {
        return this.dailyRate;
    }

    public Car dailyRate(Float dailyRate) {
        this.setDailyRate(dailyRate);
        return this;
    }

    public void setDailyRate(Float dailyRate) {
        this.dailyRate = dailyRate;
    }

    public CarType getCarType() {
        return this.carType;
    }

    public Car carType(CarType carType) {
        this.setCarType(carType);
        return this;
    }

    public void setCarType(CarType carType) {
        this.carType = carType;
    }

    public Insurance getInsurance() {
        return this.insurance;
    }

    public void setInsurance(Insurance insurance) {
        this.insurance = insurance;
        this.insuranceId = insurance != null ? insurance.getId() : null;
    }

    public Car insurance(Insurance insurance) {
        this.setInsurance(insurance);
        return this;
    }

    public Set<Equipment> getEquipments() {
        return this.equipments;
    }

    public void setEquipments(Set<Equipment> equipments) {
        this.equipments = equipments;
    }

    public Car equipments(Set<Equipment> equipments) {
        this.setEquipments(equipments);
        return this;
    }

    public Car addEquipment(Equipment equipment) {
        this.equipments.add(equipment);
        return this;
    }

    public Car removeEquipment(Equipment equipment) {
        this.equipments.remove(equipment);
        return this;
    }

    public Long getInsuranceId() {
        return this.insuranceId;
    }

    public void setInsuranceId(Long insurance) {
        this.insuranceId = insurance;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Car)) {
            return false;
        }
        return getId() != null && getId().equals(((Car) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Car{" +
            "id=" + getId() +
            ", brand='" + getBrand() + "'" +
            ", model='" + getModel() + "'" +
            ", dailyRate=" + getDailyRate() +
            ", carType='" + getCarType() + "'" +
            "}";
    }
}
