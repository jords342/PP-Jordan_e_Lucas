package br.cefetmg.quadrafacil.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.FetchType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.JoinColumn;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Quadra {

    @Id
    private String idQuadra;

    @Column(length = 100, nullable = false)
    private String nome;

    @Column(length = 400, nullable = false)
    private String endereco;

    @Column(length = 9)
    private String cep;

    @Column(length = 100)
    private String cidade;

    @Column(length = 2)
    private String estado;

    @Column(length = 150)
    private String bairro;

    @Column(length = 200)
    private String complemento;

    @Column(nullable = false)
    private Integer horaAbertura;

    @Column(nullable = false)
    private Integer horaFechamento;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal precoAluguel;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "quadra_esportes", joinColumns = @JoinColumn(name = "quadra_id"))
    @Column(name = "esporte", length = 50)
    private List<String> esportes = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "equipamento", joinColumns = @JoinColumn(name = "quadra_id"))
    private List<Equipamento> equipamentos = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoAcesso tipoAcesso;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Situacao situacao;

    @Column(nullable = false)
    private String proprietarioId;

    @Column(nullable = false)
    private String criadoEm;

    @PrePersist
    public void prePersist() {
        if (this.idQuadra == null || this.idQuadra.isEmpty()) {
            this.idQuadra = java.util.UUID.randomUUID().toString();
        }
        if (this.criadoEm == null || this.criadoEm.isEmpty()) {
            this.criadoEm = java.time.LocalDateTime.now().toString();
        }
        if (this.horaAbertura == null) {
            this.horaAbertura = 0;
        }
        if (this.horaFechamento == null) {
            this.horaFechamento = 23;
        }
        if (this.esportes == null) {
            this.esportes = new ArrayList<>();
        }
        if (this.equipamentos == null) {
            this.equipamentos = new ArrayList<>();
        }
    }

    public enum TipoAcesso {
        PUBLICO, PRIVADO
    }

    public enum Situacao {
        PENDENTE, ATIVA, INATIVA
    }
}