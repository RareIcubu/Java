package com.mycompany.myapp.repository.rowmapper;

import com.mycompany.myapp.domain.Equipment;
import io.r2dbc.spi.Row;
import java.util.function.BiFunction;
import org.springframework.stereotype.Service;

/**
 * Converter between {@link Row} to {@link Equipment}, with proper type conversions.
 */
@Service
public class EquipmentRowMapper implements BiFunction<Row, String, Equipment> {

    private final ColumnConverter converter;

    public EquipmentRowMapper(ColumnConverter converter) {
        this.converter = converter;
    }

    /**
     * Take a {@link Row} and a column prefix, and extract all the fields.
     * @return the {@link Equipment} stored in the database.
     */
    @Override
    public Equipment apply(Row row, String prefix) {
        Equipment entity = new Equipment();
        entity.setId(converter.fromRow(row, prefix + "_id", Long.class));
        entity.setName(converter.fromRow(row, prefix + "_name", String.class));
        entity.setPrice(converter.fromRow(row, prefix + "_price", Float.class));
        return entity;
    }
}
