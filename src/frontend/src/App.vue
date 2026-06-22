<script setup lang="ts">
import { loginApi } from "@/api/auth";
import { getTimelineApi } from "@/api/parking";
import type { TimelineSpace } from "@/api/parking";
import { UI_MESSAGES } from "@/constants/messages";
import { toUserFacingErrorMessage } from "@/utils/errorMapper";
import { ref, onMounted } from "vue";

// TODO: 全体的に見直す
// このファイル肥大化しているようなきがするが良い？

/** 入力値 */
const buildingNumber = ref("");
const roomNumber = ref("");
const password = ref("");

/** メッセージ */
const errorMessage = ref("");
const successMessage = ref("");

/** ログイン状態 */
const isLoggedIn = ref(false);

/** タイムライン */
const timeline = ref<TimelineSpace[]>([]);
const selectedDate = ref(new Date().toISOString().split("T")[0]);

/**
 * ログイン処理
 * @returns void
 */
const login = async (): Promise<void> => {
  errorMessage.value = "";
  successMessage.value = "";

  if (!validateLoginFields()) {
    errorMessage.value = UI_MESSAGES.REQUIRED_FIELDS;
    return;
  }

  try {
    const response = await loginApi({
      buildingNumber: Number(buildingNumber.value),
      roomNumber: Number(roomNumber.value),
      password: password.value,
    });

    const token = response.token;
    localStorage.setItem("token", token);

    // TODO: 初回ログインについての実装を行う
    successMessage.value = UI_MESSAGES.LOGIN_SUCCESS;

    setTimeout(() => {
      isLoggedIn.value = true;
      loadTimeline();
    }, 1000);
  } catch (error: unknown) {
    errorMessage.value = toUserFacingErrorMessage(error);
  }
};

/**
 * タイムラインを読み込む
 * @returns void
 */
const loadTimeline = async (): Promise<void> => {
  try {
    timeline.value = await getTimelineApi(selectedDate.value);
  } catch (error: unknown) {
    console.error("Failed to load timeline:", error);
  }
};

/**
 * 日付変更時の処理
 * @returns void
 */
const onDateChange = (): void => {
  loadTimeline();
};

/**
 * ログイン項目を検証する
 * @returns boolean
 */
const validateLoginFields = (): boolean => {
  if (!buildingNumber.value || !roomNumber.value || !password.value) {
    return false;
  }
  return true;
};

/**
 * トークンの有効期限を確認する
 * @param token JWT トークン
 * @returns boolean 有効な場合true
 */
const isTokenValid = (token: string): boolean => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return false;
    }
    // ペイロード部分をデコード
    const payload = JSON.parse(atob(parts[1])) as { exp?: number };
    if (!payload.exp) {
      return false;
    }
    // 現在時刻とトークン有効期限を比較（expはUNIXタイムスタンプ秒）
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

/**
 * 初期化
 */
onMounted(() => {
  // TODO: ローカルストレージからtokenってとっていいの？
  // ローカルストレージからtokenが消去されるのはどんなとき？
  // そもそもローカルストレージはどこにある？
  const token = localStorage.getItem("token");
  if (token && isTokenValid(token)) {
    isLoggedIn.value = true;
    loadTimeline();
  } else if (token) {
    // 有効期限切れのトークンは削除
    localStorage.removeItem("token");
  }
});
</script>

<template>
  <div v-if="isLoggedIn">
    <div style="max-width: 800px; margin: 20px auto">
      <h1>駐車場予約システム</h1>
      <h2>予約状況</h2>

      <div style="margin-bottom: 20px">
        <label for="date">日付:</label>
        <input
          id="date"
          v-model="selectedDate"
          type="date"
          @change="onDateChange"
        />
      </div>

      <div
        v-if="timeline.length === 0"
        style="text-align: center; padding: 50px"
      >
        読み込み中...
      </div>

      <div v-else>
        <div
          v-for="space in timeline"
          :key="space.parkingSpaceId"
          style="margin-bottom: 20px; border: 1px solid #ccc; padding: 10px"
        >
          <h3>{{ space.parkingSpaceNumber }}</h3>
          <div v-if="space.reservations.length === 0">予約なし</div>
          <div v-else>
            <div
              v-for="reservation in space.reservations"
              :key="reservation.startTime"
              style="margin: 5px 0"
            >
              <span :style="{ color: reservation.isMine ? 'green' : 'gray' }">
                {{ new Date(reservation.startTime).toLocaleTimeString() }} -
                {{ new Date(reservation.endTime).toLocaleTimeString() }}
                {{ reservation.isMine ? "(自分の予約)" : "(他人の予約)" }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else>
    <div style="max-width: 400px; margin: 50px auto">
      <h1>{{ UI_MESSAGES.APP_TITLE }}</h1>
      <h2>{{ UI_MESSAGES.LOGIN_TITLE }}</h2>

      <div style="margin-bottom: 10px">
        <input
          v-model="buildingNumber"
          :placeholder="UI_MESSAGES.BUILDING_PLACEHOLDER"
          type="number"
        />
      </div>

      <div style="margin-bottom: 10px">
        <input
          v-model="roomNumber"
          :placeholder="UI_MESSAGES.ROOM_PLACEHOLDER"
          type="number"
        />
      </div>

      <div style="margin-bottom: 10px">
        <input
          v-model="password"
          type="password"
          :placeholder="UI_MESSAGES.PASSWORD_PLACEHOLDER"
        />
      </div>

      <button @click="login">{{ UI_MESSAGES.LOGIN_BUTTON }}</button>

      <p v-if="successMessage" style="color: green">
        {{ successMessage }}
      </p>

      <p v-if="errorMessage" style="color: red">
        {{ errorMessage }}
      </p>
    </div>
  </div>
</template>
