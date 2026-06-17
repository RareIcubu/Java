package com.mycompany.myapp.domain;

import static com.mycompany.myapp.domain.ClientTestSamples.*;
import static com.mycompany.myapp.domain.RentalTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.mycompany.myapp.web.rest.TestUtil;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ClientTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Client.class);
        Client client1 = getClientSample1();
        Client client2 = new Client();
        assertThat(client1).isNotEqualTo(client2);

        client2.setId(client1.getId());
        assertThat(client1).isEqualTo(client2);

        client2 = getClientSample2();
        assertThat(client1).isNotEqualTo(client2);
    }

    @Test
    void rentalTest() {
        Client client = getClientRandomSampleGenerator();
        Rental rentalBack = getRentalRandomSampleGenerator();

        client.addRental(rentalBack);
        assertThat(client.getRentals()).containsOnly(rentalBack);
        assertThat(rentalBack.getClient()).isEqualTo(client);

        client.removeRental(rentalBack);
        assertThat(client.getRentals()).doesNotContain(rentalBack);
        assertThat(rentalBack.getClient()).isNull();

        client.rentals(new HashSet<>(Set.of(rentalBack)));
        assertThat(client.getRentals()).containsOnly(rentalBack);
        assertThat(rentalBack.getClient()).isEqualTo(client);

        client.setRentals(new HashSet<>());
        assertThat(client.getRentals()).doesNotContain(rentalBack);
        assertThat(rentalBack.getClient()).isNull();
    }
}
