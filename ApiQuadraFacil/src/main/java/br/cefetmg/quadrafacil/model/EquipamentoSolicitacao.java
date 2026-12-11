package br.cefetmg.quadrafacil.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class EquipamentoSolicitacao {

    @Column(nullable = false)
    private String equipamentoId;

    @Column(nullable = false, length = 100)
    private String nomeEquipamento;

    @Column(nullable = false)
    private boolean incluso;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal precoContratado;

}