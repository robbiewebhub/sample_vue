<template>
<div>
  <RejectModal
    v-model="showRejectModal"
    title="Rejection Reason"
    @close="handleModalClose"
    @submit="handleReject"
  >
    <div class="form-group">
      <label>Reason</label>
      <textarea
        v-model="rejectReason"
        class="form-control"
        rows="3"
        placeholder="Enter reason..."
      ></textarea>
    </div>
  </RejectModal>

  <div class="content-wrapper">
    <ContentHeaderPage :title="header.title" :activeTitle="header.activeTitle" />
    <section class="content">
      <div class="container-fluid">
        <div class="row">
          <div class="col-md-12">
            <div class="card">
              <div class="card-body">
                <div class="tab-content">
                  <div class="tab-pane active" id="settings">
                    <div class="card">
                      <div class="card-body">
                        <div class="row">
                          <div class="col-md-12">
                            <div class="form-group">
                              <label>Name</label>
                              <div>{{ data.name }}</div>
                            </div>
                          </div>
                          <div class="col-md-12">
                            <div class="form-group">
                              <label>Sub-Admin</label>
                              <div>
                                {{ assignedSubAdmin ? assignedSubAdmin : "Not Assigned" }}
                              </div>
                            </div>
                          </div>
                          <div class="col-md-12">
                            <div class="form-group">
                              <label>Description</label>
                              <div>{{ data.description }}</div>
                            </div>
                          </div>

                          <div class="col-md-12">
                            <div class="form-group">
                              <label>Media</label>
                              <ImageOrVideoPreview :src="getMediaUrl(data.cover)" />
                            </div>
                          </div>

                          <div class="col-md-12">
                            <div class="form-group">
                              <label>Filters</label>
                              <div v-for="fil in filters" :key="fil.key">
                                {{ fil.title }}
                              </div>
                            </div>
                          </div>
                          <div v-if="data?.caseContent?.notes" class="col-md-12">
                            <div class="form-group">
                              <label>Notes</label>
                              <div
                                class="note-text mb-2"
                                v-html="data.caseContent.notes"
                              ></div>
                            </div>
                          </div>

                          <div
                            v-if="
                              data?.caseContent?.videos &&
                              data?.caseContent?.videos?.length
                            "
                            class="mb-4"
                          >
                            <label>videos Set</label><br />
                            <div
                              v-for="video in data?.caseContent?.videos"
                              :key="video.id"
                              class="mb-3"
                            >
                              <ImageOrVideoPreview :src="getMediaUrl(video.fileName)" />
                            </div>
                          </div>

                          <div class="col-md-12">
                            <div
                              class="form-group"
                              v-if="data.caseContent?.images?.length"
                            >
                              <label>Image Set</label><br />
                              <Swiper
                                :slides-per-view="1"
                                :space-between="10"
                                navigation
                                pagination
                                class="mySwiper"
                              >
                                <div
                                  v-for="(group, groupIndex) in data.caseContent.images"
                                  :key="groupIndex"
                                  class="image-group"
                                >
                                  <h3 class="set-name">{{ group.setName }}</h3>
                                  <Swiper :options="swiperOptions">
                                    <SwiperSlide
                                      v-for="image in group.images"
                                      :key="image.id"
                                      class="swiper-image-slide"
                                    >
                                      <img
                                        :src="getMediaUrl(image.fileName)"
                                        alt="Case image"
                                        class="swiper-image"
                                      />
                                    </SwiperSlide>
                                  </Swiper>
                                </div>
                              </Swiper>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="card-footer">
                        <div class="row">
                          <div class="col-md-12" v-if="isModeration">
                            <div class="form-group">
                              <label>Comment</label>
                              <div class="flex gap-4">
                                <textarea
                                  v-model="comment"
                                  class="form-control flex-1 mr-2"
                                  rows="3"
                                  style="width: 900px"
                                  placeholder="Write your comment..."
                                ></textarea>
                                <button class="btn btn-primary" @click="submitComment">
                                  Submit
                                </button>
                              </div>
                            </div>
                          </div>

                          <div v-if="isDeleted" class="d-flex">
                            <button class="btn btn-success mr-2" @click="deleteApprove()">
                              Approve
                            </button>
                            <button class="btn btn-danger mr-2" @click="deleteReject()">
                              Reject
                            </button>
                          </div>

                          <div v-if="isModeration || isEdited" class="d-flex">
                            <button class="btn btn-success mr-2" @click="approve(true)">
                              Approve
                            </button>

                            <button
                              class="btn btn-danger mr-2"
                              @click="showRejectModal = true"
                            >
                              Reject
                            </button>
                          </div>

                          <button
                            v-if="!isDeleted && !isEdited && !isModeration"
                            class="btn btn-warning"
                            :class="{ disabled: isSetAsMonthCase }"
                            @click="assingOfMonth"
                          >
                            Assing case of the month
                          </button>

                          <select
                            v-if="!isDeleted && this.role === 'admin'"
                            v-model="data.assignToSubadmin"
                            class="btn btn-success ml-2"
                          >
                            <option value="undefined" disabled>Select subadmin</option>
                            <template v-if="loading">
                              <option>Loading...</option>
                            </template>
                            <template v-if="data.subAdmins && data.subAdmins.length > 0">
                              <option
                                v-for="item in data.subAdmins"
                                :key="item.id"
                                :value="item.id"
                              >
                                {{ item.firstName }} {{ item.lastName }}
                              </option>
                            </template>
                          </select>
                          <!-- Assign Subadmin Button -->
                          <button
                            v-if="!isDeleted && this.role === 'admin'"
                            class="btn btn-primary ml-2"
                            @click="assignCaseToSubadmin(data.assignToSubadmin)"
                            :disabled="!data.assignToSubadmin"
                          >
                            Assign Subadmin
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <teleport to="body" v-if="loaders?.global">
      <LoaderFull />
    </teleport>
  </div>
  </div>
</template>

<script>
import sweetalert2Mixin from "../../mixins/sweetalert2Mixin";
import provider from "@/provider";
import {backendUrl} from '@/globalConfig'
import DatePicker from "../../components/inc/DatePicker.vue";
import ImageInput from "../../components/inc/ImageInput.vue";
import EventParticipants from "@/pages/EventsCalendar/EventParticipants.vue";
import TableComponent from "@/components/TableComponent.vue";
import DateTimePicker from "@/components/inc/DateTimePicker.vue";
import HTMLEditor from "@/components/inc/HTMLEditor.vue";
import ImageOrVideoInput from "@/components/inc/ImageOrVideoInput.vue";
import ImageOrVideoPreview from "@/components/inc/ImageOrVideoPreview.vue";
import RejectModal from "@/pages/Articles/RejectModal.vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";

export default {
  mixins: [sweetalert2Mixin],
  components: {
    ImageOrVideoPreview,
    ImageOrVideoInput,
    HTMLEditor,
    DateTimePicker,
    TableComponent,
    EventParticipants,
    DatePicker,
    ImageInput,
    RejectModal,
  },
  data: () => ({
    header: { activeTitle: "Cases", title: "" },
    data: {
      name: "",
      description: "",
    },
    isModeration: false,
    isDeleted: false,
    isEdited: false,
    role: "",
    showRejectModal: false,
    rejectReason: "",
    isSetAsMonthCase: false,
    filters: [],
    subAdmins: [],
    assignToSubadmin: null,
    assignedSubAdmin: null,
    caseUserId: null,
    comment: "",
    // drawing ,
  }),
  async mounted() {
    this.switchLoader("global", true);
    this.role = localStorage.getItem("role");

    try {
      await this.loadData();
      await this.getSubadmin();
    } catch (err) {
      this._serverError(err.message).then((res) => {
        this.$router.push(this.globalPath(`pages`));
      });
    }
    this.switchLoader("global", false);
  },
  computed: {},
  methods: {
    getMediaUrl(item) {
      return "https://"+backendUrl+":4044" + item;
    },

    async loadData() {
      if (this.loadItemById) {
        const response = await provider.get(`casses/${this.$route.params.id}`);
        if (!response.success) throw Error(response.message);
        this.header = { title: response.data.name, activeTitle: "Cases" };
        this.data = response.data;
        this.isModeration = response.data.moderationStatus === "pending";
        this.isDeleted = response.data.moderationStatus === "deleted";
        this.isEdited = response.data.moderationStatus === "edited";
        this.assignedSubAdmin = response.data?.assignedUserName;
        this.caseUserId = response.data?.user.id;
        this.filters = response.data.filters.map((prof) => ({
          key: prof.id,
          title: prof.name,
        }));
      }
    },

    async assingOfMonth() {
      this.switchLoader("global", true);
      try {
        this.isSetAsMonthCase = true;
        const approveRes = await this.approveAssign();
        if (approveRes.success) {
          this._successMessage("Assign!", "Has been assigned.");
        }
        if (approveRes && !approveRes.success) {
          this.isSetAsMonthCase = false;
          return this._serverError(approveRes.message);
        }
      } catch (err) {
        console.error(err);
        this.isSetAsMonthCase = false;
        this._serverError("Something went wrong");
      }
      this.switchLoader("global", false);
    },

    async approveAssign() {
      return provider.post(
        `casses/assign-case/${this.$route.params.id}`,
        JSON.stringify({
          id: this.$route.params.id,
        })
      );
    },

    async undoDelete() {
      return provider.put(
        `casses/rejectDeleteCaseRequest/${this.$route.params.id}`,
        JSON.stringify({})
      );
    },

    async submitComment() {
      this.switchLoader("global", true);
      try {
        const sendMail = await this.commentSend();
        if (sendMail.success === true) {
          this._successMessage("Success", "Mail has been sent");
          this.$router.push(this.globalPath("casses/moderate"));
        } else {
          this._errorMessage("Failed", sendMail.message);
        }
      } catch (error) {
        this._errorMessage("Error", "Something went wrong");
      }
      this.switchLoader("global", false);
    },

    async commentSend() {
      return provider.post(
        `casses/SendCommentEmail`,
        JSON.stringify({
          comment: this.comment,
          id: this.caseUserId,
          caseId: this.$route.params.id,
          role: this.role,
        })
      );
    },

    async deleteReject() {
      this.switchLoader("global", true);
      try {
        const deleteReject = await this.undoDelete();

        if (deleteReject.success) {
          this._successMessage("Success", "Case delete Request Rejected");
          this.$router.push(this.globalPath("casses/delete"));
        } else {
          console.log(deleteReject, "dkjasnd");
          this._errorMessage("Error", deleteReject.message);
        }
      } catch (error) {
        this._serverError("Something went wrong");
      }
      this.switchLoader("global", false);
    },

    async deleteApprove() {
      this.switchLoader("global", true);
      try {
        const approveRes = await this.deleteCase();
        if (approveRes.success) {
          this._successMessage("Success", "Case has been deleted.");
          this.$router.push(this.globalPath("casses/delete"));
        }
        if (approveRes && !approveRes.success) {
          return this._serverError(approveRes.message);
        }
      } catch (error) {
        this._serverError("Something went wrong");
      }
      this.switchLoader("global", false);
    },

    async deleteCase() {
      return provider.delete(`casses/${this.$route.params.id}`);
    },

    async approve(status) {
      this.switchLoader("global", true);
      try {
        const approveRes = await this.approveCase(status);
        console.log("oookk", approveRes);

        if (approveRes.success) {
          status
            ? this._successMessage("Approved!", "Has been approved.")
            : this._successMessage("Rejected!", "Has been rejected.");
        }

        if (approveRes && !approveRes.success)
          return this._serverError(approveRes.message);
        
        if (this.isModeration) {
          this.$router.push(this.globalPath("casses/moderate"));
        } else if (this.isEdited) {
          this.$router.push(this.globalPath("casses/edited"));
        } else {
          this.$router.push(this.globalPath("casses"));
        }
      } catch (err) {
        console.error(err);
        this._serverError("Something went wrong");
      }
      await this.loadData();
      this.switchLoader("global", false);
    },

    async approveCase(status, reason = null) {
      const moderationType = this.isModeration
        ? "pending"
        : this.isEdited
        ? "edited"
        : null;
      // console.log('ressonnn', reason, 'rejectreason', this.rejectReason);
      if (status) {
        const response = await provider.post(
          `casses/approveCase`,
          JSON.stringify({
            caseId: this.$route.params.id,
            status: "approved",
            moderationType,
          })
        );
        return response;
      } else if (!status) {
        const response = await provider.post(
          `casses/approveCase`,
          JSON.stringify({
            caseId: this.$route.params.id,
            status: "rejected",
            reason,
            moderationType,
          })
        );
        return response;
      }
    },

    async assignCaseToSubadmin(id) {
      try {
        const response = await provider.post(
          backendUrl+":4044/admin/casses/assign-subAdmin",
          JSON.stringify({ subAdminId: id, caseId: this.$route.params.id }),
          undefined,
          { prefix: "" },
          true
        );
        if (response.success) {
          this._successMessage("Success", "Sub-admin assigned successfully");
          await this.loadData();
          await this.getSubadmin();
        }
      } catch (err) {
        this._serverError("Something went wrong while assigning the subadmin.");
      }
    },

    async handleModalClose() {
      this.rejectReason = "";
      this.showRejectModal = false;
    },

    async getSubadmin() {
      this.loading = true;
      try {
        const subadmins = await this.getSubAdmins();
        this.data.subAdmins = subadmins;
      } catch (error) {
        console.log(error);
      } finally {
        this.loading = false;
      }
    },

    async handleReject() {
      if (!this.rejectReason || this.rejectReason.trim() === "") {
        this.showRejectModal = false;
        return this._serverError("Please provide a reason for rejection.");
      }
      this.showRejectModal = false;
      this.switchLoader("global", true);
      try {
        const response = await this.approveCase(false, this.rejectReason);
        if (response.success) {
          this._successMessage("Rejected!", "The Case has been rejected.");
          this.rejectReason = "";
          // await this.loadData();
          if (this.isModeration) {
            this.$router.push(this.globalPath("casses/moderate"));
          } else {
            this.$router.push(this.globalPath("casses"));
          }
        } else {
          this._serverError(response.message);
        }
      } catch (err) {
        this._serverError("Something went wrong while rejecting the article.");
      }
      this.switchLoader("global", false);
    },

    async getSubAdmins() {
      const response = await provider.post(
        backendUrl+":4044/admin/sub-admin",
        undefined,
        { prefix: "" },
        true
      );
      if (!response.success) {
        throw new Error(response.message);
      }
      return response.data;
    },
  },
};
</script>

<style>
.mySwiper {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
}

.swiper-image-slide {
  /* display: flex; */
  justify-content: center;
  align-items: center;
}

.swiper-image {
  width: 100%;
  max-width: 400px;
  height: 300px;
  margin: 3px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid #ccc;
}
</style>
