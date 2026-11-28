describe('Daily Mission E2E Functional Tests', () => {
  const testUser = {
    email: 'user.test@careerbytes.id',
    password: 'Password123!',
  };

  const mockUser = {
    id: 1,
    name: 'User Test',
    email: testUser.email,
    role: 'Backend Developer',
    roleId: 1,
  };

  const mockLevelsPayload = {
    roleId: 1,
    roleName: 'Backend Developer',
    levels: [
      {
        id: 101,
        order: 1,
        level: 'Beginner',
        levelLabel: 'Core Engineering Foundations',
        description: 'Membangun fondasi arsitektur dan kualitas kode.',
        isUnlocked: true,
      },
    ],
  };

  const mockTasksPayload = [
    {
      id: 501,
      roadmapLevelId: 101,
      order: 1,
      title: 'System Design & Testing Reflection',
      difficulty: 'Easy',
      durationMinutes: 30,
      hasSubmission: false,
    },
  ];

  const mockTaskDetailPayload = {
    id: 501,
    title: 'System Design & Testing Reflection',
    category: 'Backend Developer',
    difficulty: 'Easy',
    durationMinutes: 30,
    description: 'Refleksikan penerapan pengujian fungsional pada sistem.',
    question1: 'Apa tantangan utama dalam merancang alur pengujian aplikasi ini?',
    question2: 'Bagaimana pendekatan teknis yang kamu pilih untuk menyelesaikannya?',
    question3: 'Apa dampak perbaikan tersebut terhadap stabilitas aplikasi?',
  };

  const setupMissionIntercepts = () => {
    cy.intercept('GET', '**/api/career-roadmap/default', {
      statusCode: 200,
      body: {
        success: true,
        data: { roleId: 1, roleName: 'Backend Developer' },
      },
    }).as('getDefaultRoadmap');

    cy.intercept('GET', '**/api/roles/popular', {
      statusCode: 200,
      body: {
        success: true,
        total: 1,
        data: [{ id: 1, name: 'Backend Developer', isPopular: true }],
      },
    }).as('getPopularRoles');

    cy.intercept('GET', '**/api/daily-mission/roadmap/*', {
      statusCode: 200,
      body: { success: true, data: mockLevelsPayload },
    }).as('getMissionLevels');

    cy.intercept('GET', '**/api/daily-mission/tasks/*', {
      statusCode: 200,
      body: { success: true, data: mockTasksPayload },
    }).as('getLevelTasks');

    cy.intercept('GET', '**/api/daily-mission/task/*', {
      statusCode: 200,
      body: { success: true, data: mockTaskDetailPayload },
    }).as('getTaskDetail');
  };

  const navigateToTaskAssessment = () => {
    setupMissionIntercepts();
    cy.visit('/daily-mission');
    cy.wait('@getMissionLevels');
    cy.wait('@getLevelTasks');

    cy.contains('button', 'Open Tasks', { timeout: 10000 }).click();
    cy.contains('button', 'Start Task', { timeout: 10000 }).click();
    cy.wait('@getTaskDetail');

    cy.get('body').then(($body) => {
      const startBtn = $body
        .find('button')
        .filter((_, el) => /start|begin|kerjakan|mulai|continue/i.test(el.innerText));

      if (startBtn.length > 0) {
        cy.wrap(startBtn.first()).click();
      } else {
        cy.visit('/daily-mission/task/101/501/assessment');
        cy.wait('@getTaskDetail');
      }
    });
  };

  beforeEach(() => {
    cy.login(testUser.email, testUser.password);

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        success: true,
        user: mockUser,
        data: mockUser,
      },
    }).as('getMe');
  });

  it('TC-MISSION-01: Menampilkan daftar level dan ringkasan statistik Daily Mission', () => {
    setupMissionIntercepts();
    cy.visit('/daily-mission');
    cy.wait('@getMissionLevels');
    cy.wait('@getLevelTasks');

    cy.contains('Daily Mission').should('be.visible');
    cy.contains('Core Engineering Foundations').should('be.visible');
    cy.contains('button', 'Open Tasks').should('be.visible');
  });

  it('TC-MISSION-02: Boundary Value Analysis - Validasi minimal 10 karakter pada Reflection 1', () => {
    navigateToTaskAssessment();

    // Batas bawah tidak valid: 9 karakter pada Reflection 1
    cy.get('textarea[name="answer-answer1"]').clear();
    cy.get('textarea[name="answer-answer1"]').type('123456789');
    cy.contains('button', 'Next Question').click();

    // Validasi client-side di TaskAssessmentPage memunculkan pesan error
    cy.contains('Tulis jawaban minimal 10 karakter sebelum lanjut.').should('be.visible');
  });

  it('TC-MISSION-03: Mengisi 3 refleksi, menyimpan draft, dan melakukan submit task', () => {
    cy.intercept('POST', '**/api/daily-mission/task/*/draft', {
      statusCode: 200,
      body: {
        success: true,
        message: 'Draft berhasil disimpan',
        data: { status: 'draft' },
      },
    }).as('saveDraft');

    cy.intercept('POST', '**/api/daily-mission/task/*/submit', {
      statusCode: 201,
      body: {
        success: true,
        message: 'Task berhasil di-submit!',
        data: {
          taskId: 501,
          status: 'submitted',
          score: 90,
        },
      },
    }).as('submitTask');

    navigateToTaskAssessment();

    // Reflection 1 (>= 10 karakter) -> Save Draft -> Next Question
    cy.get('textarea[name="answer-answer1"]').clear();
    cy.get('textarea[name="answer-answer1"]').type(
      'Tantangan utama adalah memastikan alur autentikasi dan state sinkron.'
    );
    cy.contains('button', 'Save Draft').click();
    cy.wait('@saveDraft').its('response.statusCode').should('eq', 200);
    cy.contains('Draft saved').should('be.visible');

    cy.contains('button', 'Next Question').click();
    cy.wait('@saveDraft');

    // Reflection 2 (>= 10 karakter) -> Next Question
    cy.get('textarea[name="answer-answer2"]').clear();
    cy.get('textarea[name="answer-answer2"]').type(
      'Menggunakan Cypress E2E dan intercept API untuk memvalidasi perilaku UI.'
    );
    cy.contains('button', 'Next Question').click();
    cy.wait('@saveDraft');

    // Reflection 3 (>= 10 karakter) -> Submit Task
    cy.get('textarea[name="answer-answer3"]').clear();
    cy.get('textarea[name="answer-answer3"]').type(
      'Aplikasi menjadi lebih stabil dengan cakupan regresi yang terukur.'
    );
    cy.contains('button', 'Submit Task').click();

    cy.wait('@submitTask').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.url().should('include', '/daily-mission/task/result');
  });
});