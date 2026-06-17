package com.mycompany.myapp.repository.rowmapper;

import com.mycompany.myapp.domain.Insurance;
import io.r2dbc.spi.Row;
import java.time.LocalDate;
import java.util.function.BiFunction;
import org.springframework.stereotype.Service;

/**
 * Converter between {@link Row} to {@link Insurance}, with proper type conversions.
 */
@Service
public class InsuranceRowMapper implements BiFunction<Row, String, Insurance> {

    private final ColumnConverter converter;

    public InsuranceRowMapper(ColumnConverter converter) {
        this.converter = converter;
    }

    /**
     * Take a {@link Row} and a column prefix, and extract all the fields.
     * @return the {@link Insurance} stored in the database.
     */
    @Override
    public Insurance apply(Row row, String prefix) {
        Insurance entity = new Insurance();
        entity.setId(converter.fromRow(row, prefix + "_id", Long.class));
        entity.setPolicyNumber(converter.fromRow(row, prefix + "_policy_number", String.class));
        entity.setExpiryDate(converter.fromRow(row, prefix + "_expiry_date", LocalDate.class));
        return entity;
    }
}
