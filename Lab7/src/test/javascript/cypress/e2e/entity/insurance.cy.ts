import {
  entityConfirmDeleteButtonSelector,
  entityCreateButtonSelector,
  entityCreateCancelButtonSelector,
  entityCreateSaveButtonSelector,
  entityDeleteButtonSelector,
  entityDetailsBackButtonSelector,
  entityDetailsButtonSelector,
  entityEditButtonSelector,
  entityTableSelector,
} from '../../support/entity';

describe('Insurance e2e test', () => {
  const insurancePageUrl = '/insurance';
  const insurancePageUrlPattern = new RegExp('/insurance(\\?.*)?$');
  let username: string;
  let password: string;
  const insuranceSample = { policyNumber: 'patiently sightseeing', expiryDate: '2026-06-17' };

  let insurance;

  before(() => {
    cy.credentials().then(credentials => {
      ({ username, password } = credentials);
    });
  });

  beforeEach(() => {
    cy.login(username, password);
  });

  beforeEach(() => {
    cy.intercept('GET', '/api/insurances+(?*|)').as('entitiesRequest');
    cy.intercept('POST', '/api/insurances').as('postEntityRequest');
    cy.intercept('DELETE', '/api/insurances/*').as('deleteEntityRequest');
  });

  afterEach(() => {
    if (insurance) {
      cy.authenticatedRequest({
        method: 'DELETE',
        url: `/api/insurances/${insurance.id}`,
      }).then(() => {
        insurance = undefined;
      });
    }
  });

  it('Insurances menu should load Insurances page', () => {
    cy.visit('/');
    cy.clickOnEntityMenuItem('insurance');
    cy.wait('@entitiesRequest').then(({ response }) => {
      if (response?.body.length === 0) {
        cy.get(entityTableSelector).should('not.exist');
      } else {
        cy.get(entityTableSelector).should('exist');
      }
    });
    cy.getEntityHeading('Insurance').should('exist');
    cy.url().should('match', insurancePageUrlPattern);
  });

  describe('Insurance page', () => {
    it('should have translated page title', () => {
      cy.visit(insurancePageUrl);
      cy.getEntityHeading('Insurance').should('not.contain', 'labApp.insurance.home.title');
    });

    describe('create button click', () => {
      beforeEach(() => {
        cy.visit(insurancePageUrl);
        cy.wait('@entitiesRequest');
      });

      it('should load create Insurance page', () => {
        cy.get(entityCreateButtonSelector).click();
        cy.url().should('match', new RegExp('/insurance/new$'));
        cy.getEntityCreateUpdateHeading('Insurance');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', insurancePageUrlPattern);
      });
    });

    describe('with existing value', () => {
      beforeEach(() => {
        cy.authenticatedRequest({
          method: 'POST',
          url: '/api/insurances',
          body: insuranceSample,
        }).then(({ body }) => {
          insurance = body;

          cy.intercept(
            {
              method: 'GET',
              url: '/api/insurances+(?*|)',
              times: 1,
            },
            {
              statusCode: 200,
              headers: {
                link: '<http://localhost/api/insurances?page=0&size=20>; rel="last",<http://localhost/api/insurances?page=0&size=20>; rel="first"',
              },
              body: [insurance],
            },
          ).as('entitiesRequestInternal');
        });

        cy.visit(insurancePageUrl);

        cy.wait('@entitiesRequestInternal');
      });

      it('detail button click should load details Insurance page', () => {
        cy.get(entityDetailsButtonSelector).first().click();
        cy.getEntityDetailsHeading('insurance');
        cy.get(entityDetailsBackButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', insurancePageUrlPattern);
      });

      it('edit button click should load edit Insurance page and go back', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Insurance');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', insurancePageUrlPattern);
      });

      it('edit button click should load edit Insurance page and save', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Insurance');
        cy.get(entityCreateSaveButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', insurancePageUrlPattern);
      });

      it('last delete button click should delete instance of Insurance', () => {
        cy.get(entityDeleteButtonSelector).last().click();
        cy.getEntityDeleteDialogHeading('insurance').should('exist');
        cy.get(entityConfirmDeleteButtonSelector).click();
        cy.wait('@deleteEntityRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(204);
        });
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', insurancePageUrlPattern);

        insurance = undefined;
      });
    });
  });

  describe('new Insurance page', () => {
    beforeEach(() => {
      cy.visit(insurancePageUrl);
      cy.get(entityCreateButtonSelector).click();
      cy.getEntityCreateUpdateHeading('Insurance');
    });

    it('should create an instance of Insurance', () => {
      cy.get(`[data-cy="policyNumber"]`).type('too');
      cy.get(`[data-cy="policyNumber"]`).should('have.value', 'too');

      cy.get(`[data-cy="expiryDate"]`).type('2026-06-16');
      cy.get(`[data-cy="expiryDate"]`).blur();
      cy.get(`[data-cy="expiryDate"]`).should('have.value', '2026-06-16');

      cy.get(entityCreateSaveButtonSelector).click();

      cy.wait('@postEntityRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        insurance = response.body;
      });
      cy.wait('@entitiesRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(200);
      });
      cy.url().should('match', insurancePageUrlPattern);
    });
  });
});
