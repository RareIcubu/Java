package com.mycompany.myapp.domain;

import jakarta.validation.constraints.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

/**
 * A Insurance.
 */
@Table("insurance")
@SuppressWarnings("common-java:DuplicatedBlocks")
public class Insurance implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @Column("id")
    private Long id;

    @NotNull
    @Column("policy_number")
    private String policyNumber;

    @NotNull
    @Column("expiry_date")
    private LocalDate expiryDate;

    @org.springframework.data.annotation.Transient
    private Car car;

    // jhipster-needle-entity-add-field - JHipster will add fields here

    public Long getId() {
        return this.id;
    }

    public Insurance id(Long id) {
        this.setId(id);
        return this;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPolicyNumber() {
        return this.policyNumber;
    }

    public Insurance policyNumber(String policyNumber) {
        this.setPolicyNumber(policyNumber);
        return this;
    }

    public void setPolicyNumber(String policyNumber) {
        this.policyNumber = policyNumber;
    }

    public LocalDate getExpiryDate() {
        return this.expiryDate;
    }

    public Insurance expiryDate(LocalDate expiryDate) {
        this.setExpiryDate(expiryDate);
        return this;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public Car getCar() {
        return this.car;
    }

    public void setCar(Car car) {
        if (this.car != null) {
            this.car.setInsurance(null);
        }
        if (car != null) {
            car.setInsurance(this);
        }
        this.car = car;
    }

    public Insurance car(Car car) {
        this.setCar(car);
        return this;
    }

    // jhipster-needle-entity-add-getters-setters - JHipster will add getters and setters here

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Insurance)) {
            return false;
        }
        return getId() != null && getId().equals(((Insurance) o).getId());
    }

    @Override
    public int hashCode() {
        // see https://vladmihalcea.com/how-to-implement-equals-and-hashcode-using-the-jpa-entity-identifier/
        return getClass().hashCode();
    }

    // prettier-ignore
    @Override
    public String toString() {
        return "Insurance{" +
            "id=" + getId() +
            ", policyNumber='" + getPolicyNumber() + "'" +
            ", expiryDate='" + getExpiryDate() + "'" +
            "}";
    }
}
