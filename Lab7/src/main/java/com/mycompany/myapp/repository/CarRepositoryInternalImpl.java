package com.mycompany.myapp.repository;

import com.mycompany.myapp.domain.Car;
import com.mycompany.myapp.domain.Equipment;
import com.mycompany.myapp.repository.rowmapper.CarRowMapper;
import com.mycompany.myapp.repository.rowmapper.InsuranceRowMapper;
import io.r2dbc.spi.Row;
import io.r2dbc.spi.RowMetadata;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.r2dbc.convert.R2dbcConverter;
import org.springframework.data.r2dbc.core.R2dbcEntityOperations;
import org.springframework.data.r2dbc.core.R2dbcEntityTemplate;
import org.springframework.data.r2dbc.repository.support.SimpleR2dbcRepository;
import org.springframework.data.relational.core.sql.Column;
import org.springframework.data.relational.core.sql.Comparison;
import org.springframework.data.relational.core.sql.Condition;
import org.springframework.data.relational.core.sql.Conditions;
import org.springframework.data.relational.core.sql.Expression;
import org.springframework.data.relational.core.sql.Select;
import org.springframework.data.relational.core.sql.SelectBuilder.SelectFromAndJoinCondition;
import org.springframework.data.relational.core.sql.Table;
import org.springframework.data.relational.repository.support.MappingRelationalEntityInformation;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.r2dbc.core.RowsFetchSpec;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/**
 * Spring Data R2DBC custom repository implementation for the Car entity.
 */
@SuppressWarnings("unused")
class CarRepositoryInternalImpl extends SimpleR2dbcRepository<Car, Long> implements CarRepositoryInternal {

    private final DatabaseClient db;
    private final R2dbcEntityTemplate r2dbcEntityTemplate;
    private final EntityManager entityManager;

    private final InsuranceRowMapper insuranceMapper;
    private final CarRowMapper carMapper;

    private static final Table entityTable = Table.aliased("car", EntityManager.ENTITY_ALIAS);
    private static final Table insuranceTable = Table.aliased("insurance", "insurance");

    private static final EntityManager.LinkTable equipmentLink = new EntityManager.LinkTable(
        "rel_car__equipment",
        "car_id",
        "equipment_id"
    );

    public CarRepositoryInternalImpl(
        R2dbcEntityTemplate template,
        EntityManager entityManager,
        InsuranceRowMapper insuranceMapper,
        CarRowMapper carMapper,
        R2dbcEntityOperations entityOperations,
        R2dbcConverter converter
    ) {
        super(
            new MappingRelationalEntityInformation(converter.getMappingContext().getRequiredPersistentEntity(Car.class)),
            entityOperations,
            converter
        );
        this.db = template.getDatabaseClient();
        this.r2dbcEntityTemplate = template;
        this.entityManager = entityManager;
        this.insuranceMapper = insuranceMapper;
        this.carMapper = carMapper;
    }

    @Override
    public Flux<Car> findAllBy(Pageable pageable) {
        return createQuery(pageable, null).all();
    }

    RowsFetchSpec<Car> createQuery(Pageable pageable, Condition whereClause) {
        List<Expression> columns = CarSqlHelper.getColumns(entityTable, EntityManager.ENTITY_ALIAS);
        columns.addAll(InsuranceSqlHelper.getColumns(insuranceTable, "insurance"));
        SelectFromAndJoinCondition selectFrom = Select.builder()
            .select(columns)
            .from(entityTable)
            .leftOuterJoin(insuranceTable)
            .on(Column.create("insurance_id", entityTable))
            .equals(Column.create("id", insuranceTable));
        // we do not support Criteria here for now as of https://github.com/jhipster/generator-jhipster/issues/18269
        String select = entityManager.createSelect(selectFrom, Car.class, pageable, whereClause);
        return db.sql(select).map(this::process);
    }

    @Override
    public Flux<Car> findAll() {
        return findAllBy(null);
    }

    @Override
    public Mono<Car> findById(Long id) {
        Comparison whereClause = Conditions.isEqual(entityTable.column("id"), Conditions.just(id.toString()));
        return createQuery(null, whereClause).one();
    }

    @Override
    public Mono<Car> findOneWithEagerRelationships(Long id) {
        return findById(id);
    }

    @Override
    public Flux<Car> findAllWithEagerRelationships() {
        return findAll();
    }

    @Override
    public Flux<Car> findAllWithEagerRelationships(Pageable page) {
        return findAllBy(page);
    }

    private Car process(Row row, RowMetadata metadata) {
        Car entity = carMapper.apply(row, "e");
        entity.setInsurance(insuranceMapper.apply(row, "insurance"));
        return entity;
    }

    @Override
    public <S extends Car> Mono<S> save(S entity) {
        return super.save(entity).flatMap((S e) -> updateRelations(e));
    }

    protected <S extends Car> Mono<S> updateRelations(S entity) {
        Mono<Void> result = entityManager
            .updateLinkTable(equipmentLink, entity.getId(), entity.getEquipments().stream().map(Equipment::getId))
            .then();
        return result.thenReturn(entity);
    }

    @Override
    public Mono<Void> deleteById(Long entityId) {
        return deleteRelations(entityId).then(super.deleteById(entityId));
    }

    protected Mono<Void> deleteRelations(Long entityId) {
        return entityManager.deleteFromLinkTable(equipmentLink, entityId);
    }
}
