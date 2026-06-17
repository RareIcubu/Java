package com.mycompany.myapp.repository.rowmapper;

import com.mycompany.myapp.domain.Rental;
import io.r2dbc.spi.Row;
import java.time.LocalDate;
import java.util.function.BiFunction;
import org.springframework.stereotype.Service;

/**
 * Converter between {@link Row} to {@link Rental}, with proper type conversions.
 */
@Service
public class RentalRowMapper implements BiFunction<Row, String, Rental> {

    private final ColumnConverter converter;

    public RentalRowMapper(ColumnConverter converter) {
        this.converter = converter;
    }

    /**
     * Take a {@link Row} and a column prefix, and extract all the fields.
     * @return the {@link Rental} stored in the database.
     */
    @Override
    public Rental apply(Row row, String prefix) {
        Rental entity = new Rental();
        entity.setId(converter.fromRow(row, prefix + "_id", Long.class));
        entity.setStartDate(converter.fromRow(row, prefix + "_start_date", LocalDate.class));
        entity.setEndDate(converter.fromRow(row, prefix + "_end_date", LocalDate.class));
        entity.setTotalCost(converter.fromRow(row, prefix + "_total_cost", Float.class));
        entity.setClientId(converter.fromRow(row, prefix + "_client_id", Long.class));
        return entity;
    }
}
