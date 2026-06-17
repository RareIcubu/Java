package com.mycompany.myapp.repository;

import com.mycompany.myapp.domain.Insurance;
import org.springframework.data.domain.Pageable;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

/**
 * Spring Data R2DBC repository for the Insurance entity.
 */
@SuppressWarnings("unused")
@Repository
public interface InsuranceRepository extends ReactiveCrudRepository<Insurance, Long>, InsuranceRepositoryInternal {
    Flux<Insurance> findAllBy(Pageable pageable);

    @Query("SELECT * FROM insurance entity WHERE entity.id not in (select car_id from car)")
    Flux<Insurance> findAllWhereCarIsNull();

    @Override
    <S extends Insurance> Mono<S> save(S entity);

    @Override
    Flux<Insurance> findAll();

    @Override
    Mono<Insurance> findById(Long id);

    @Override
    Mono<Void> deleteById(Long id);
}

interface InsuranceRepositoryInternal {
    <S extends Insurance> Mono<S> save(S entity);

    Flux<Insurance> findAllBy(Pageable pageable);

    Flux<Insurance> findAll();

    Mono<Insurance> findById(Long id);
    // this is not supported at the moment because of https://github.com/jhipster/generator-jhipster/issues/18269
    // Flux<Insurance> findAllBy(Pageable pageable, Criteria criteria);
}
