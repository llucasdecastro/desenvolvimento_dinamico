import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, Perfil as PerfilUsuario } from '../../core/auth-service';
import { CepService, Endereco } from '../../core/cep-service';

@Component({
  selector: 'app-perfil',
  imports: [FormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil implements OnInit {
  private auth = inject(AuthService);
  private cepService = inject(CepService);

  perfil = signal<PerfilUsuario | null>(null);

  cep = signal('');
  endereco = signal<Endereco | null>(null);
  mensagemCep = signal('');

  ngOnInit(): void {
    // Sem token (ou com token falso) o servidor responde 401 e o erroInterceptor leva para /entrar.
    this.auth.perfil().subscribe({
      next: p => this.perfil.set(p),
      error: () => { /* o erroInterceptor já cuidou do 401 */ }
    });
  }

  buscarCep(): void {
    this.endereco.set(null);
    this.mensagemCep.set('');

    this.cepService.buscar(this.cep()).subscribe({
      next: e => {
        if (e) {
          this.endereco.set(e);
        } else {
          this.mensagemCep.set('CEP não encontrado.');
        }
      },
      error: () => this.mensagemCep.set('CEP inválido. Digite 8 números.')
    });
  }
}
