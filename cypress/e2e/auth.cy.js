describe('Modul Autentikasi - CareerBytes', () => {
  const validUser = {
    email: 'user.test@careerbytes.id',
    password: 'Password123!',
  };

  it('TC-AUTH-01: Negative Test - Gagal login dengan password salah (401 Unauthorized)', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: {
        success: false,
        message: 'Email atau password salah',
      },
    }).as('loginFailedApi');

    cy.visit('/login');
    cy.get('input[name="email"], input[type="email"]').clear();
    cy.get('input[name="email"], input[type="email"]').type(validUser.email);
    cy.get('input[name="password"], input[type="password"]').clear();
    cy.get('input[name="password"], input[type="password"]').type('PasswordSalah123!');
    cy.get('button[type="submit"]').click();

    cy.wait('@loginFailedApi').its('response.statusCode').should('eq', 401);
    cy.url().should('include', '/login');
  });

  it('TC-AUTH-02: Negative Test - Gagal login dengan format email tidak valid (EP)', () => {
    cy.visit('/login');
    cy.get('input[name="email"], input[type="email"]').clear();
    cy.get('input[name="email"], input[type="email"]').type('bukan-format-email');
    cy.get('input[name="password"], input[type="password"]').clear();
    cy.get('input[name="password"], input[type="password"]').type(validUser.password);
    cy.get('button[type="submit"]').click();

    // Validasi HTML5 / client-side mencegah submit dan menahan user di /login
    cy.url().should('include', '/login');
  });

  it('TC-AUTH-03: Positive Test - Berhasil login dengan kredensial valid', () => {
    const mockUser = {
      id: 1,
      name: 'User Test',
      email: validUser.email,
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
    }).as('loginSuccessApi');

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        success: true,
        user: mockUser,
        data: mockUser,
      },
    }).as('getMeApi');

    cy.visit('/login');
    cy.get('input[name="email"], input[type="email"]').clear();
    cy.get('input[name="email"], input[type="email"]').type(validUser.email);
    cy.get('input[name="password"], input[type="password"]').clear();
    cy.get('input[name="password"], input[type="password"]').type(validUser.password);
    cy.get('button[type="submit"]').click();

    cy.wait('@loginSuccessApi').its('response.statusCode').should('eq', 200);
    cy.url().should('not.include', '/login');
    cy.get('nav').should('be.visible');
  });
});