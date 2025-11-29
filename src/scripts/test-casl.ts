import { prisma } from '@/lib/prisma';
import { createAbilityFor, UserWithRelations } from '@/lib/abilities';

// Script para probar CASL con diferentes usuarios y roles
async function testCASL() {
  console.log('🧪 Iniciando pruebas de CASL...\n');

  try {
    // Obtener usuarios de prueba con diferentes roles
    const usuarios = await prisma.usuarios.findMany({
      include: {
        rol: true,
        organizacion: true,
      },
      take: 5
    });

    if (usuarios.length === 0) {
      console.log('❌ No se encontraron usuarios para probar');
      return;
    }

    console.log(`📊 Probando con ${usuarios.length} usuarios:\n`);

    for (const usuario of usuarios) {
      console.log(`👤 Usuario: ${usuario.nombre_completo || 'Sin nombre'}`);
      console.log(`   Perfil: ${usuario.rol.nombre}`);
      console.log(`   División: ${usuario.division?.nombre || 'Sin división'}`);
      console.log(`   Departamento: ${usuario.departamento?.nombre || 'Sin departamento'}`);
      console.log(`   Unidad: ${usuario.unidad?.nombre || 'Sin unidad'}`);

      // Crear habilidad para el usuario
      const ability = await createAbilityFor(usuario as UserWithRelations);

      // Probar diferentes permisos
      const tests = [
        { action: 'read', subject: 'proyectos' as const },
        { action: 'create', subject: 'proyectos' as const },
        { action: 'update', subject: 'proyectos' as const },
        { action: 'delete', subject: 'proyectos' as const },
        { action: 'read', subject: 'documentos' as const },
        { action: 'create', subject: 'documentos' as const },
        { action: 'read', subject: 'usuarios' as const },
        { action: 'manage', subject: 'all' as const },
      ];

      console.log('   Permisos:');
      for (const test of tests) {
        const canDo = ability.can(test.action, test.subject);
        const status = canDo ? '✅' : '❌';
        console.log(`     ${status} ${test.action} ${test.subject}`);
      }

      // Probar condiciones específicas
      console.log('   Condiciones específicas:');
      
      // Probar lectura de proyectos de su división
      const canReadOwnDivisionProjects = ability.can('read', 'proyectos', { 
        division_id: usuario.division_id 
      });
      console.log(`     ${canReadOwnDivisionProjects ? '✅' : '❌'} read proyectos de su división`);

      // Probar lectura de proyectos que creó
      const canReadOwnProjects = ability.can('read', 'proyectos', { 
        creado_por: usuario.id 
      });
      console.log(`     ${canReadOwnProjects ? '✅' : '❌'} read proyectos que creó`);

      // Probar lectura de usuarios de su departamento
      if (usuario.departamento_id) {
        const canReadDepartmentUsers = ability.can('read', 'usuarios', { 
          departamento_id: usuario.departamento_id 
        });
        console.log(`     ${canReadDepartmentUsers ? '✅' : '❌'} read usuarios de su departamento`);
      }

      // Probar permisos específicos para invitados
      if (usuario.rol.nombre === 'Invitado') {
        console.log('   Permisos específicos de invitado:');
        const canReadDocuments = ability.can('read', 'documentos');
        const canReadDocumentsWithConditions = ability.can('read', 'documentos', { 
          proyecto: { division_id: usuario.division_id } 
        });
        console.log(`     ${canReadDocuments ? '✅' : '❌'} read documentos (general)`);
        console.log(`     ${canReadDocumentsWithConditions ? '✅' : '❌'} read documentos de su división`);
      }

      // Obtener reglas para consultas Prisma
      const projectRules = ability.rulesFor('read', 'proyectos');
      console.log(`   Reglas para consultas Prisma: ${projectRules.length} reglas encontradas`);

      if (projectRules.length > 0) {
        const conditions = projectRules.map(rule => rule.conditions || {});
        console.log(`     Condiciones: ${JSON.stringify(conditions, null, 2)}`);
      }

      console.log(''); // Línea en blanco
    }

    console.log('✅ Pruebas de CASL completadas');

  } catch (error) {
    console.error('❌ Error en las pruebas de CASL:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar las pruebas si se llama directamente
if (require.main === module) {
  testCASL();
}

export { testCASL };
