Cypress.Commands.add('login', (email, password) => {
  cy.session([email, password], () => {
    const mockUser = {
      id: 1,
      name: 'User Test',
      email,
      role: 'Backend Developer',
      roleId: 1,
    };

    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        success: true,
        message: 'Login successful',
        token: 'mock-jwt-token-careerbytes',
        data: {
          token: 'mock-jwt-token-careerbytes',
          user: mockUser,
        },
      },
    }).as('loginCommandRequest');

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        success: true,
        user: mockUser,
        data: mockUser,
      },
    }).as('getMeCommandRequest');

    cy.visit('/login');
    cy.get('input[name="email"], input[type="email"]').clear();
    cy.get('input[name="email"], input[type="email"]').type(email);
    cy.get('input[name="password"], input[type="password"]').clear();
    cy.get('input[name="password"], input[type="password"]').type(password);
    cy.get('button[type="submit"]').click();

    cy.wait('@loginCommandRequest');
    cy.url().should('not.include', '/login');
  });
});