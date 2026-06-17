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

describe('Equipment e2e test', () => {
  const equipmentPageUrl = '/equipment';
  const equipmentPageUrlPattern = new RegExp('/equipment(\\?.*)?$');
  let username: string;
  let password: string;
  const equipmentSample = { name: 'toady', price: 7644.36 };

  let equipment;

  before(() => {
    cy.credentials().then(credentials => {
      ({ username, password } = credentials);
    });
  });

  beforeEach(() => {
    cy.login(username, password);
  });

  beforeEach(() => {
    cy.intercept('GET', '/api/equipment+(?*|)').as('entitiesRequest');
    cy.intercept('POST', '/api/equipment').as('postEntityRequest');
    cy.intercept('DELETE', '/api/equipment/*').as('deleteEntityRequest');
  });

  afterEach(() => {
    if (equipment) {
      cy.authenticatedRequest({
        method: 'DELETE',
        url: `/api/equipment/${equipment.id}`,
      }).then(() => {
        equipment = undefined;
      });
    }
  });

  it('Equipments menu should load Equipments page', () => {
    cy.visit('/');
    cy.clickOnEntityMenuItem('equipment');
    cy.wait('@entitiesRequest').then(({ response }) => {
      if (response?.body.length === 0) {
        cy.get(entityTableSelector).should('not.exist');
      } else {
        cy.get(entityTableSelector).should('exist');
      }
    });
    cy.getEntityHeading('Equipment').should('exist');
    cy.url().should('match', equipmentPageUrlPattern);
  });

  describe('Equipment page', () => {
    it('should have translated page title', () => {
      cy.visit(equipmentPageUrl);
      cy.getEntityHeading('Equipment').should('not.contain', 'labApp.equipment.home.title');
    });

    describe('create button click', () => {
      beforeEach(() => {
        cy.visit(equipmentPageUrl);
        cy.wait('@entitiesRequest');
      });

      it('should load create Equipment page', () => {
        cy.get(entityCreateButtonSelector).click();
        cy.url().should('match', new RegExp('/equipment/new$'));
        cy.getEntityCreateUpdateHeading('Equipment');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', equipmentPageUrlPattern);
      });
    });

    describe('with existing value', () => {
      beforeEach(() => {
        cy.authenticatedRequest({
          method: 'POST',
          url: '/api/equipment',
          body: equipmentSample,
        }).then(({ body }) => {
          equipment = body;

          cy.intercept(
            {
              method: 'GET',
              url: '/api/equipment+(?*|)',
              times: 1,
            },
            {
              statusCode: 200,
              headers: {
                link: '<http://localhost/api/equipment?page=0&size=20>; rel="last",<http://localhost/api/equipment?page=0&size=20>; rel="first"',
              },
              body: [equipment],
            },
          ).as('entitiesRequestInternal');
        });

        cy.visit(equipmentPageUrl);

        cy.wait('@entitiesRequestInternal');
      });

      it('detail button click should load details Equipment page', () => {
        cy.get(entityDetailsButtonSelector).first().click();
        cy.getEntityDetailsHeading('equipment');
        cy.get(entityDetailsBackButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', equipmentPageUrlPattern);
      });

      it('edit button click should load edit Equipment page and go back', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Equipment');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', equipmentPageUrlPattern);
      });

      it('edit button click should load edit Equipment page and save', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Equipment');
        cy.get(entityCreateSaveButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', equipmentPageUrlPattern);
      });

      it('last delete button click should delete instance of Equipment', () => {
        cy.get(entityDeleteButtonSelector).last().click();
        cy.getEntityDeleteDialogHeading('equipment').should('exist');
        cy.get(entityConfirmDeleteButtonSelector).click();
        cy.wait('@deleteEntityRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(204);
        });
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', equipmentPageUrlPattern);

        equipment = undefined;
      });
    });
  });

  describe('new Equipment page', () => {
    beforeEach(() => {
      cy.visit(equipmentPageUrl);
      cy.get(entityCreateButtonSelector).click();
      cy.getEntityCreateUpdateHeading('Equipment');
    });

    it('should create an instance of Equipment', () => {
      cy.get(`[data-cy="name"]`).type('seldom');
      cy.get(`[data-cy="name"]`).should('have.value', 'seldom');

      cy.get(`[data-cy="price"]`).type('23407.07');
      cy.get(`[data-cy="price"]`).should('have.value', '23407.07');

      cy.get(entityCreateSaveButtonSelector).click();

      cy.wait('@postEntityRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        equipment = response.body;
      });
      cy.wait('@entitiesRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(200);
      });
      cy.url().should('match', equipmentPageUrlPattern);
    });
  });
});
