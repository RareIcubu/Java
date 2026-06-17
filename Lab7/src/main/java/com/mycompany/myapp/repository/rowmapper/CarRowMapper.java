package com.mycompany.myapp.repository.rowmapper;

import com.mycompany.myapp.domain.Car;
import com.mycompany.myapp.domain.enumeration.CarType;
import io.r2dbc.spi.Row;
import java.util.function.BiFunction;
import org.springframework.stereotype.Service;

/**
 * Converter between {@link Row} to {@link Car}, with proper type conversions.
 */
@Service
public class CarRowMapper implements BiFunction<Row, String, Car> {

    private final ColumnConverter converter;

    public CarRowMapper(ColumnConverter converter) {
        this.converter = converter;
    }

    /**
     * Take a {@link Row} and a column prefix, and extract all the fields.
     * @return the {@link Car} stored in the database.
     */
    @Override
    public Car apply(Row row, String prefix) {
        Car entity = new Car();
        entity.setId(converter.fromRow(row, prefix + "_id", Long.class));
        entity.setBrand(converter.fromRow(row, prefix + "_brand", String.class));
        entity.setModel(converter.fromRow(row, prefix + "_model", String.class));
        entity.setDailyRate(converter.fromRow(row, prefix + "_daily_rate", Float.class));
        entity.setCarType(converter.fromRow(row, prefix + "_car_type", CarType.class));
        entity.setInsuranceId(converter.fromRow(row, prefix + "_insurance_id", Long.class));
        return entity;
    }
}
